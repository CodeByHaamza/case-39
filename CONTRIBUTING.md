# Working the case

Thanks for stepping in from the rain. This page says how to run the game, what will get a pull request refused, and how the code is written.

> **Spoilers.** `affaire/`, `docs/` and a good part of `atelier/` hold the solutions. Play first. And never name a culprit in an issue, a pull request or a commit message.

## Start

You need Node 24, Python 3.12 and, for the pictures, Docker. On Windows, use Git Bash.

```sh
make install      # once: dependencies, the browser for the tests, the pre-commit hook
make dev          # http://localhost:3000
make check        # everything the CI checks, before you push
```

| Command | When |
|---|---|
| `make verifier` | after any change in `affaire/`: does each case still have one culprit, and only one? |
| `make graphe` | if a card, a time or a link of case 1 changes |
| `make images` | if a screen changes. `make images-refaire` if you meant it, then **look** at the pictures |
| `make documents` | if a document or a clue changes |
| `python atelier/fiche.py` | if the story of case 2 or 3 changes: its page in `docs/` follows |
| `python atelier/simuler.py` | before touching a rule of the board: thousands of games, rule against rule |
| `cd jeu && npx vitest run tests/partie.test.ts` | one unit test file |
| `cd jeu && npm run e2e -- cartes` | one end-to-end file |

## What is not up for discussion

1. **Opening the dev tools shows nothing the player has not found.** The browser only gets what [`vue()`](jeu/src/moteur/vue.ts) returns: never a missing card, a link, the truth, or the ending before the accusation. A new secret field also goes into [`tests/secrets.ts`](jeu/tests/secrets.ts).
2. **What the player writes stays with them.** No text of theirs goes to the server, only card numbers.
3. **`CASE39_SECRET` is never in git, in the Docker image or in a log.**
4. **A refused trio does not say which thread is wrong.** From the second refusal in a row, it says how many hold. A mistake of method is explained, and costs nothing.
5. **Nobody is pointed at before the end.** Every suspect stays likeable, and no line, picture or animation singles one out.
6. **The last scene is never announced**, and an innocent never attacks the inspector.
7. **Story, drawings and texts are original.** Borrow a technique, never a character or a sentence.

## Two engines, one rule

[`jeu/src/moteur/regles.ts`](jeu/src/moteur/regles.ts) and [`atelier/verifier.py`](atelier/verifier.py) say the same thing, and a test compares them over every possible game. A rule changes in both, or in neither.

If the game refuses a pair of cards you can defend, that is a bug. Tell us why it holds: the pair goes into `aussi` (it is worth the link) or `accords` (the two cards agree), in the six languages.

A game is the list of the player's actions, signed, and replayed at each request. So a field added to an action must be **optional**, or the games in progress stop replaying. Changing a text breaks nothing. Changing places, cards or links restarts every game of that case.

## Writing code here

- **The code speaks French**, without accents, comments included. It is the project's voice, and the names match the story files. If your French is rusty, write it in English: it will be translated before the merge.
- **Every text exists in six languages** (English, French, Spanish, German, Italian, Brazilian Portuguese). English is the original. Only speak two of them? Say so in the pull request and we will finish it together.
- **Characters talk like people**: a concrete detail rather than a fine phrase.
- **A red test first.** A test that passes before the fix proves nothing.
- A component has its own `*.module.css`. What several share is in `commun.module.css` and `carte.module.css`.
- Every animation respects the player's "calm" setting, and there is **never more than one flash per second**.
- Everything can be played with a mouse, a keyboard or a finger, from 390 px wide.

## Traps we already paid for

- French texts hold non-breaking spaces: compare with `\u00a0`.
- Windows does not see the difference between `Enquete.tsx` and `enquete.tsx`. The CI does.
- A container in `overflow: hidden` still scrolls when a child gets the focus: use `overflow: clip`.
- React Flow forces `visibility: visible` on its cards: hiding the board also takes `inert`.
- The pictures in `jeu/documents/` are only served by `/api/document`. Never copy them to `jeu/public/`.

## Sending it

One branch and one pull request per idea, against `main`. The title says what changes for the player. Once the CI is green, it is merged as a single commit.

By contributing, you agree that your code is published under the [MIT License](LICENSE), and your texts, drawings or sounds under [CC BY-NC-SA 4.0](LICENSE-CONTENT.txt).
