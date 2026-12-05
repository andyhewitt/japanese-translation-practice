# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Hibi Japanese is built for its owner’s self-study. The learner practices at A1 or A2, reading short English prompts and writing Japanese responses for everyday situations.

## Product Purpose

Help the learner express everyday needs in written Japanese with wording and politeness that fit the situation. Success means using a grammar pattern correctly on the first submission across three distinct situations and revisiting it in later reviews.

## Positioning

Each exercise is grounded in a Can-do Objective from the Japan Foundation’s *Irodori: Japanese for Life in Japan*. The exercise identifies the situation and who the learner is addressing, links to the relevant lesson, and lets the learner practice the same communication goal with different prompts.

## Operating Context

The learner can follow the learning path from A1 or A2 or choose a situation such as a supermarket, clinic, train station, or workplace. A2 workplace practice includes reporting problems, asking for help or permission, scheduling meetings, and explaining delays. The app runs in a browser and can be installed as a progressive web app. The deployed app is invite-only. Cloudflare Access handles sign-in and the Worker checks the verified email against the approved addresses.

Prepared exercises can reopen offline after an initial signed-in visit. GPT feedback and generated variations require a connection and, in the deployed app, an active sign-in. If the session expires, the learner can sign in again and resubmit the saved draft.

## Capabilities and Constraints

- GPT feedback covers meaning, naturalness, and grammar. It explains a correction or grammar point in English, gives a short example, and shows a natural Japanese reference translation. Kana-only answers and valid alternative wording are accepted.
- Mastery credit requires correct use of the target grammar pattern on the first submission in each of three distinct situations. A valid answer using different grammar still earns acceptance. Successful retries are practice. The first review is due the day after mastery.
- Drafts, progress, and recent attempts are stored in the browser on the current device. The app has no cross-device progress sync.
- Prepared prompts shuffle across grammar patterns at the active level. The app remembers shown and skipped prompts on the current device to avoid repeats within a rotation. Due reviews can interrupt the rotation and prefer prompts the learner has seen least recently.
- Generated variations are available on demand and stay tied to the selected Can-do Objective. The app supplies the Irodori lesson reference from its curriculum data.

## Brand Commitments

The product name is Hibi Japanese. The interface uses English for instructions and explanations and Japanese for learner responses, examples, and reference translations.

## Evidence on Hand

- [Curriculum and prepared exercises](public/curriculum.js)
- [Practice terminology](GLOSSARY.md)
- [Curriculum decision](docs/adr/0001-use-irodori-for-exercise-objectives.md)
- [Device-local progress decision](docs/adr/0002-keep-learning-progress-on-the-device.md)

## Product Principles

- Tie each exercise to a practical communication goal and give the learner enough context to choose an appropriate response.
- Accept natural Japanese that fits the situation. Award mastery credit when the attempt demonstrates the target pattern.
- Build mastery across situations and revisit patterns after mastery.
- Keep personal practice easy to resume by saving the learner’s draft and progress on the device.
