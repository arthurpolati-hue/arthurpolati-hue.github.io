/* ═══════════════════════════════════════════════════════════════════════════
   ENVOI AUTOMATIQUE D'UNE SÉANCE OUBLIÉE — commun à s.html et coach.html
   ═══════════════════════════════════════════════════════════════════════════
   Pas de serveur (plan Spark) : rien ne peut partir d'une page fermée. Pendant la
   saisie, le client garde donc un brouillon prêt à envoyer :
     - sur son téléphone (`ard:attente:{id}_{date}`) ;
     - en ligne (`brouillons/{id}_{date}`).
   DELAI_MS après la dernière saisie, il devient une vraie séance : par le téléphone
   du client si la page est ouverte (ou rouverte), sinon par l'espace coach à son
   ouverture. Les lecteurs de `sessions` n'ont rien à savoir des brouillons.

   brouillon = { clientId, date, majLe (ms, dernière saisie), seance: { …document sessions } }
   Pas d'import Firebase : api = { db, doc, getDoc, setDoc, deleteDoc }.
*/
import { msDe } from './commun.js';

export const DELAI_MS = 30 * 60 * 1000;

export const estMur = (b, maintenant = Date.now()) => !!(b && b.majLe && maintenant - b.majLe >= DELAI_MS);

/**
 * Transforme un brouillon mûr en séance. N'écrase jamais une séance envoyée APRÈS la
 * dernière saisie du brouillon. Renvoie la séance écrite, ou null si rien à faire.
 * Lève une erreur si la lecture ou l'écriture échoue (on réessaiera).
 * `ecrire` permet à s.html de passer par son envoi tolérant au manque de réseau.
 */
export async function envoyerBrouillon(api, b, ecrire = p => p){
  const id = `${b.clientId}_${b.date}`;
  const ref = api.doc(api.db, 'sessions', id);
  const snap = await api.getDoc(ref);
  const dejaPlusRecente = snap.exists() && msDe(snap.data().completedAt) >= b.majLe;
  let seance = null;
  if(!dejaPlusRecente){
    // completedAt = dernière saisie : c'est le moment où la séance a été faite.
    seance = { ...b.seance, completedAt: new Date(b.majLe), envoiAuto: true };
    await ecrire(api.setDoc(ref, seance, { merge: true }));
  }
  // Le brouillon a servi. Un échec ici est sans conséquence : il sera ignoré ensuite.
  api.deleteDoc(api.doc(api.db, 'brouillons', id)).catch(e => console.warn('[ARD] Brouillon non effacé', e && e.code));
  return seance;
}
