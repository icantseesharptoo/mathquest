/* Firebase settings for sign-in. Leave FIREBASE_CONFIG as null to use the site without accounts (everything open,
   progress kept only in this browser). To turn accounts on, paste the web app config from the Firebase console
   (Project settings → Your apps → SDK setup and configuration → Config). These values are not secret: the
   Firestore rules in firestore.rules decide who may read and write. See README.md → Accounts. */
window.FIREBASE_CONFIG=null;
/* window.FIREBASE_CONFIG={
  apiKey:"…",
  authDomain:"your-project.firebaseapp.com",
  projectId:"your-project",
  appId:"…"
}; */

// Students sign in with a username only. Firebase needs an e-mail address, so the username is turned into
// <username>@<this domain>. No mail is ever sent there. If you change it, change it in firestore.rules too.
window.STUDENT_EMAIL_DOMAIN='students.mathquest.local';
// Teachers added by hand in the Firebase console can sign in with a username: <username>@<this domain>.
// The main teacher is "teacher" → teacher@teachers.mathquest.local (see README → Accounts → Main teacher).
window.TEACHER_EMAIL_DOMAIN='teachers.mathquest.local';
