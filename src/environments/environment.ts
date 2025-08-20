// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  boardName: 'Project X',
  firebaseConfig: {
    apiKey: "AIzaSyDA4y10DePR7ixWQrwl3EMmhvQDg__qICs",
    authDomain: "enqufy-c663a.firebaseapp.com",
    projectId: "enqufy-c663a",
    storageBucket: "enqufy-c663a.firebasestorage.app",
    messagingSenderId: "87122855819",
    appId: "1:87122855819:web:8f40ccd14b9b21f3c9918e",
    measurementId: "G-PTRQ6SF9YR"
  },
  geminiEndpoint: 'https://vertex-87122855819.us-central1.run.app',
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
