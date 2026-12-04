import React, { useId, useState } from "react";
import "./DataDetective.css";

const storageKey = "horizon2046-data-detective-decisions";

function readDecisions() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function DataDetective({ exhibits, visited }) {
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [simulation, setSimulation] = useState(null);
  const [choice, setChoice] = useState("");
  const [reason, setReason] = useState("");
  const [decisions, setDecisions] = useState(readDecisions);
  const [message, setMessage] = useState("");

  const visitedIds = new Set(visited);
  const visitedExhibits = exhibits.filter((exhibit) =>
    visitedIds.has(exhibit.id)
  );

  function replayDuplicate() {
    const duplicate = visitedExhibits[0];
    if (!duplicate) return;

    const records = [...visitedExhibits, duplicate];
    const uniqueIds = new Set(records.map((exhibit) => exhibit.id));

    setSimulation({
      records,
      duplicate,
      before: records.length,
      after: uniqueIds.size,
    });
    setChoice("");
    setReason("");
    setMessage("");
  }

  function saveDecision(event) {
    event.preventDefault();

    const cleanReason = reason.trim();
    if (!simulation || !choice || !cleanReason) return;

    const decision = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      choice,
      reason: cleanReason,
      duplicateTitle: simulation.duplicate.title,
      before: simulation.before,
      after: simulation.after,
    };

    const nextDecisions = [decision, ...decisions];

    try {
      localStorage.setItem(storageKey, JSON.stringify(nextDecisions));
      setDecisions(nextDecisions);
      setMessage("Décision enregistrée dans le journal.");
      setChoice("");
      setReason("");
    } catch {
      setMessage("Impossible d’enregistrer la décision dans ce navigateur.");
    }
  }

  return (
    <div className="data-detective" lang="fr">
      <button
        type="button"
        className="data-detective__button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? "Fermer la vérification" : "Vérifier ce résultat"}
      </button>

      <div id={panelId} className="data-detective__panel" hidden={!isOpen}>
        <section>
          <h2>Origine du résultat</h2>
          <p>
            Le passeport compare les identifiants des visites au catalogue.
            Chaque exposition du catalogue est comptée une seule fois.
          </p>

          {visitedExhibits.length > 0 ? (
            <ul>
              {visitedExhibits.map((exhibit) => (
                <li key={exhibit.id}>
                  {exhibit.title} <code>{exhibit.id}</code>
                </li>
              ))}
            </ul>
          ) : (
            <p>Visitez une exposition pour pouvoir rejouer un doublon.</p>
          )}

          <button
            type="button"
            className="data-detective__button data-detective__button--secondary"
            disabled={visitedExhibits.length === 0}
            onClick={replayDuplicate}
          >
            Rejouer un doublon
          </button>
        </section>

        {simulation && (
          <section>
            <h2>Simulation du doublon</h2>
            <p>
              Le journal simulé contient deux entrées pour{" "}
              <strong>{simulation.duplicate.title}</strong>. Elles ont le même
              identifiant <code>{simulation.duplicate.id}</code>.
            </p>

            <ol>
              {simulation.records.map((exhibit, index) => (
                <li key={`${exhibit.id}-${index}`}>
                  {exhibit.title} <code>{exhibit.id}</code>
                  {index === simulation.records.length - 1 && (
                    <strong className="data-detective__duplicate">
                      {" "}· Entrée dupliquée
                    </strong>
                  )}
                </li>
              ))}
            </ol>

            <dl className="data-detective__comparison">
              <div>
                <dt>Résultat initial simulé</dt>
                <dd>
                  {simulation.before}
                  <p>Nombre d’entrées comptées</p>
                </dd>
              </div>
              <div>
                <dt>Résultat estimé après correction</dt>
                <dd>
                  {simulation.after}
                  <p>Nombre d’expositions distinctes</p>
                </dd>
              </div>
            </dl>

            <form className="data-detective__form" onSubmit={saveDecision}>
              <fieldset>
                <legend>Votre décision</legend>

                <label>
                  <input
                    type="radio"
                    name={`${panelId}-choice`}
                    checked={choice === "Accepter la correction"}
                    onChange={() => setChoice("Accepter la correction")}
                    required
                  />
                  Accepter la correction
                </label>

                <label>
                  <input
                    type="radio"
                    name={`${panelId}-choice`}
                    checked={choice === "Laisser à vérifier"}
                    onChange={() => setChoice("Laisser à vérifier")}
                    required
                  />
                  Laisser à vérifier
                </label>
              </fieldset>

              <label htmlFor={`${panelId}-reason`}>Motif de la décision</label>
              <textarea
                id={`${panelId}-reason`}
                rows={3}
                maxLength={300}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required
              />

              <button
                type="submit"
                className="data-detective__button"
                disabled={!choice || !reason.trim()}
              >
                Enregistrer la décision
              </button>
              <p role="status">{message}</p>
            </form>
          </section>
        )}

        <section>
          <h2>Journal des décisions</h2>
          {decisions.length === 0 ? (
            <p>Aucune décision enregistrée.</p>
          ) : (
            <ul className="data-detective__journal">
              {decisions.map((decision) => (
                <li key={decision.id}>
                  <strong>{decision.choice}</strong>
                  {" · "}
                  <time dateTime={decision.date}>
                    {new Date(decision.date).toLocaleString("fr-FR")}
                  </time>
                  <p>
                    {decision.duplicateTitle} · Résultat initial{" "}
                    {decision.before}, correction proposée {decision.after}.
                  </p>
                  <p>Motif : {decision.reason}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}