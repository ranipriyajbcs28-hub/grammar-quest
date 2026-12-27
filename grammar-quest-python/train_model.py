"""
Trains the local Grammar Quest AI Study Guide Classifier on all 11 TN 10th Standard
English grammar topics using available curriculum data (data/content.json).

Outputs:
  - models/grammar_model.pkl   (scikit-learn TF-IDF + LogisticRegression pipeline)
  - models/metrics.json        (cross-validated & holdout accuracy metrics)
"""

from __future__ import annotations

import json
import pickle
from collections import Counter
from pathlib import Path

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

ROOT = Path(__file__).resolve().parent
CONTENT_PATH = ROOT / "data" / "content.json"
MODELS_DIR = ROOT / "models"
MODEL_PATH = MODELS_DIR / "grammar_model.pkl"
METRICS_PATH = MODELS_DIR / "metrics.json"


# Curated high-signal example patterns supplementing data/content.json so free-text
# student queries ("change into passive", "expand ATM", "opposite of brave", etc.)
# classify accurately with zero external AI API dependency.
EXTRA_SEEDS: dict[str, list[str]] = {
    "synonym": [
        "what is the synonym of this word",
        "closest meaning word same meaning glossary",
        "find similar meaning for underlined word",
        "meaning of brink muster ledge devour gaunt",
        "what does hullabaloo indignant affluent mean",
    ],
    "antonym": [
        "what is the antonym opposite meaning",
        "opposite of ascending courage affluent gruffly",
        "give reverse meaning for underlined word",
        "antonym of inclusion artificial commence voluntary",
        "find the opposite word in the exam",
    ],
    "singular-plural": [
        "convert singular to plural form",
        "plural of radius datum bacterium crisis criterion",
        "change noun into plural analyses phenomena alumni",
        "singular plural sheeps deers furniture passers-by",
        "what is the plural form of alumnus oasis axis",
    ],
    "abbreviation": [
        "expand the abbreviation acronym full form",
        "full form of ATM ISRO IAS WHO UNESCO PAN SIM",
        "what does HDMI RAM ROM LED GPS stand for",
        "abbreviation expansion in sslc exam",
        "acronym vs abbreviation NASA RADAR UNICEF",
    ],
    "prefix-suffix": [
        "add correct prefix or suffix to root word",
        "negative prefix un in im il ir dis",
        "form noun adjective adverb using suffix ness ment ful less ous",
        "attach prefix to legal regular patient honest",
        "make new word with suffix develop happy danger",
    ],
    "tense": [
        "choose correct verb tense form",
        "simple present past future continuous perfect tense",
        "since for yesterday ago tomorrow by next year verb form",
        "had left before we reached past perfect tense",
        "have been studying since 2018 tense clue",
    ],
    "compound-words": [
        "form a compound word pattern",
        "noun plus noun gerund plus noun adjective plus noun",
        "sunflower waiting room blackboard snowfall underground",
        "combine two words into one compound word",
        "pattern of walking stick washing machine spendthrift",
    ],
    "phrasal-verbs": [
        "meaning of phrasal verb verb plus preposition",
        "give up put on put off put out call off turn down",
        "make out get through look after look into break down",
        "replace underlined word with phrasal verb",
        "idiomatic meaning of pull together tell upon",
    ],
    "simple-compound-complex": [
        "convert simple compound complex sentence",
        "in spite of despite being too to on seeing",
        "fanboys and but yet or so therefore otherwise",
        "although though because since unless when so that",
        "identify sentence type simple or compound or complex",
    ],
    "reported-speech": [
        "change direct speech into indirect reported speech",
        "said told asked exclaimed requested ordered advised",
        "backshift tense today that day tomorrow next day yesterday previous day",
        "convert quotes into reported speech statement question command",
        "universal truth does not change tense in indirect speech",
    ],
    "active-passive-voice": [
        "change active voice into passive voice",
        "passive to active by whom let be v3 past participle",
        "am is are was were being been plus v3",
        "transitive intransitive verb cannot be passive",
        "object becomes subject in passive voice",
    ],
}


def build_training_corpus(raw: dict) -> tuple[list[str], list[str], dict]:
    topics = raw["topics"]
    content = raw["content"]
    texts: list[str] = []
    labels: list[str] = []
    knowledge_base: dict[str, dict] = {}

    for t in topics:
        slug = t["slug"]
        bundle = content[slug]
        learning = bundle["learning"]

        # Store crisp quick-help card for the Emoji Guide mascot
        knowledge_base[slug] = {
            "id": t["id"],
            "slug": slug,
            "name": t["name"],
            "shortName": t["shortName"],
            "color": t["color"],
            "definition": learning["definition"],
            "tip": (learning.get("remember_points") or [learning["definition"]])[0],
            "example": learning["examples"][0] if learning.get("examples") else None,
            "url": f"/topic/{slug}/learn",
        }

        # Topic metadata document
        texts.append(f"{t['name']} {t['shortName']} {t['description']}")
        labels.append(slug)

        # Learning module documents
        texts.append(learning["introduction"])
        labels.append(slug)
        texts.append(f"{t['name']} {learning['definition']}")
        labels.append(slug)

        for rule in learning.get("rules", []):
            texts.append(f"{rule['title']} {rule['explanation']}")
            labels.append(slug)

        for ex in learning.get("examples", []):
            texts.append(f"{ex['prompt']} {ex['answer']}")
            labels.append(slug)

        for m in learning.get("common_mistakes", []):
            texts.append(f"{m['wrong']} {m['right']}")
            labels.append(slug)

        for pt in learning.get("remember_points", []):
            texts.append(pt)
            labels.append(slug)

        # Practice questions (10/topic)
        for q in bundle.get("practice", []):
            opts = " ".join(q.get("options") or [])
            pairs = " ".join(f"{p['left']} {p['right']}" for p in (q.get("match_pairs") or []))
            texts.append(f"{q['prompt']} {opts} {pairs} {q['correct_answer']} {q['explanation']}")
            labels.append(slug)

        # Quiz questions (15/topic)
        for q in bundle.get("quiz", []):
            opts = " ".join(q.get("options") or [])
            texts.append(f"{q['prompt']} {opts} {q['explanation']}")
            labels.append(slug)

        # Curated query seeds
        for s in EXTRA_SEEDS.get(slug, []):
            texts.append(s)
            labels.append(slug)

    return texts, labels, knowledge_base


def train() -> None:
    if not CONTENT_PATH.exists():
        raise FileNotFoundError(f"Missing {CONTENT_PATH}. Export content first.")

    raw = json.loads(CONTENT_PATH.read_text(encoding="utf-8"))
    texts, labels, kb = build_training_corpus(raw)

    print(f"Loaded {len(texts)} training samples across {len(set(labels))} grammar topics.")
    counts = Counter(labels)
    for k, v in sorted(counts.items()):
        print(f"  - {k:26s}: {v} samples")

    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.2, random_state=42, stratify=labels
    )

    lr_pipeline = Pipeline(
        [
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, lowercase=True, stop_words="english")),
            ("clf", LogisticRegression(C=6.0, max_iter=1000, random_state=42)),
        ]
    )

    nb_pipeline = Pipeline(
        [
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, lowercase=True, stop_words="english")),
            ("clf", MultinomialNB(alpha=0.25)),
        ]
    )

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    lr_cv = float(cross_val_score(lr_pipeline, texts, labels, cv=cv, scoring="accuracy").mean())
    nb_cv = float(cross_val_score(nb_pipeline, texts, labels, cv=cv, scoring="accuracy").mean())

    lr_pipeline.fit(X_train, y_train)
    nb_pipeline.fit(X_train, y_train)
    lr_holdout = float(accuracy_score(y_test, lr_pipeline.predict(X_test)))
    nb_holdout = float(accuracy_score(y_test, nb_pipeline.predict(X_test)))

    best_name = "TF-IDF + LogisticRegression" if lr_cv >= nb_cv else "TF-IDF + MultinomialNB"
    best_model = lr_pipeline if lr_cv >= nb_cv else nb_pipeline

    # Retrain winning model on 100% of available data for production inference
    best_model.fit(texts, labels)

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    with MODEL_PATH.open("wb") as f:
        pickle.dump({"pipeline": best_model, "knowledge_base": kb, "model_name": best_name}, f)

    metrics = {
        "model_name": best_name,
        "total_samples": len(texts),
        "num_topics": len(kb),
        "logistic_regression_cv_acc": round(lr_cv, 4),
        "logistic_regression_holdout_acc": round(lr_holdout, 4),
        "multinomial_nb_cv_acc": round(nb_cv, 4),
        "multinomial_nb_holdout_acc": round(nb_holdout, 4),
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2), encoding="utf-8")

    print("\n=== Training Complete ===")
    print(f"LogisticRegression  -> 5-fold CV: {lr_cv:.2%} | Holdout: {lr_holdout:.2%}")
    print(f"MultinomialNB       -> 5-fold CV: {nb_cv:.2%} | Holdout: {nb_holdout:.2%}")
    print(f"Selected Model      -> {best_name}")
    print(f"Saved artifact      -> {MODEL_PATH}")


if __name__ == "__main__":
    train()
