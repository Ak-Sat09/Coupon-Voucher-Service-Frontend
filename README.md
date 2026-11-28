# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Login and sessions

Login goes through the User Service on `https://chronicle-blogs.duckdns.org`. The code is in `src/utils/auth.js`.

- **Two tokens.** Login stores a 15 minute access token and a 7 day refresh token in `localStorage` (`token`, `refreshToken`, `user`).
- **Stays logged in.** Before a request, an access token that is about to expire is swapped for a new one. If the server still answers 401, the request is refreshed and retried once. Only when the refresh token is also over does the user go back to the login page.
- **One refresh at a time.** Parallel requests share one refresh, and browser tabs take turns using a Web Lock, because the server treats a refresh token used twice as stolen and ends that login.
- **Logout.** the account menu in the header has **Log out** and **Log out of all devices**. Both tell the server, so the refresh token can't be reused.
- **Other ways in.** "Sign in with a one-time code" (`/login/code`) sends a 6 digit code by email or SMS; the first login also creates the account. "Forgot password?" (`/forgot-password`) emails a reset link that opens `/reset-password`. New accounts get a confirm-email link that opens `/verify-email`; until then a banner offers to send it again.
- **Google.** "Continue with Google" appears only when the app is built with `REACT_APP_GOOGLE_CLIENT_ID` set (in Vercel: Settings → Environment Variables, then redeploy). It must be the same client id as the server's `USER_GOOGLE_CLIENT_ID`, and this site's address must be listed under **Authorized JavaScript origins** in Google Cloud Console.
- **Older server.** If the new login endpoint isn't on the server yet, login falls back to the old one (a single 24 hour token, no refresh).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
