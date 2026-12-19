<div align="center">

<img src=".github/readme/banner.svg" width="100%" alt="Case 39: an inspector walks through a rainy alley, under a red neon sign">
<img src=".github/readme/typed/en.svg" width="100%" alt="">

**English** · [Français](docs/readme/README.fr.md) · [Español](docs/readme/README.es.md) · [Deutsch](docs/readme/README.de.md) · [Italiano](docs/readme/README.it.md) · [Português](docs/readme/README.pt.md)

[![CI](https://img.shields.io/github/actions/workflow/status/CodeByHaamza/case-39/ci.yml?branch=main&style=for-the-badge&labelColor=0c0b10&label=CI)](https://github.com/CodeByHaamza/case-39/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/code-MIT-e0142a?style=for-the-badge&labelColor=0c0b10)](LICENSE)
[![CC BY-NC-SA 4.0](https://img.shields.io/badge/story-CC_BY--NC--SA-e0142a?style=for-the-badge&labelColor=0c0b10)](LICENSE-CONTENT.txt)
[![6](https://img.shields.io/badge/languages-6-d3cbb9?style=for-the-badge&labelColor=0c0b10)](jeu/src/ecran/textes)
[![Codespaces](https://img.shields.io/badge/play%20in-Codespaces-d3cbb9?style=for-the-badge&labelColor=0c0b10&logo=github)](https://codespaces.new/CodeByHaamza/case-39)

</div>

> Sunday, November 18, 1934. Eight in the morning, and it's still dark.
>
> The radiator has been out since October. There are three sips of coffee left in the pot, and on the desk, an envelope that wasn't there last night. It's from the Captain. A body, a locked-up nightclub, four people who had the run of the place. Every one of them is hiding something. Only one of them is hiding *that*.
>
> The D.A. wants a name tonight. You have a cork board, a ball of red string, and a coat that never quite dries.
>
> Come on, inspector. The rain isn't going to question them for you.

<div align="center">
<br>
<img src=".github/readme/film.webp" width="88%" alt="Half a minute of the game: the office, the alley, the club, the board, the taxi depot and the apartment">
<br><br>
</div>

**Case 39** is a film noir detective game that runs in your browser. You walk through the rooms, you pick things up, you let people talk. Then you go back to your office, you pin what you have to the board, and you pull a red thread between two cards that can't both be true.

When you're sure, you name somebody. Once.

Three cases. Six languages. No account, no ads, nothing to buy.

<img src=".github/readme/impacts.svg" width="100%" alt="">

## How it works

- **Look around.** Click on the floor and the inspector walks there, the way they did in old adventure games. What's lying under the table is usually there for a reason.
- **Let them talk.** They have an alibi, a voice and something they'd rather not mention. Prove them wrong, and they'll tell it another way.
- **Pull the thread.** A contradiction is two cards and a reason: the time, the place, or the object. You put them forward three at a time. If the three don't hold, the game says so. It won't say which one.
- **Choose somebody.** You only get one accusation, and the game lets you be wrong. You'll read what it did to them.

## Exhibits

<table>
<tr>
<td width="33%" valign="top"><img src=".github/readme/exhibits/1.svg" width="100%" alt="Your desk"><br><b>Your desk</b><br><sub>The file, the telephone, the notebook, the ashtray. Everything starts here.</sub></td>
<td width="33%" valign="top"><img src=".github/readme/exhibits/2.svg" width="100%" alt="The Black Velvet"><br><b>The Black Velvet</b><br><sub>Thirty tables, a bar, a piano. The chairs are just as the crowd left them.</sub></td>
<td width="33%" valign="top"><img src=".github/readme/exhibits/3.svg" width="100%" alt="A statement"><br><b>A statement</b><br><sub>Each suspect has a face, a voice, and a good reason to keep it short.</sub></td>
</tr>
<tr>
<td width="33%" valign="top"><img src=".github/readme/exhibits/4.svg" width="100%" alt="The board"><br><b>The board</b><br><sub>Your cards, your string, your theory. These three threads are wrong, by the way.</sub></td>
<td width="33%" valign="top"><img src=".github/readme/exhibits/5.svg" width="100%" alt="The Comet Cab Company"><br><b>The Comet Cab Company</b><br><sub>Case two. A taxi depot in the snow, and a pot of fingerprint powder.</sub></td>
<td width="33%" valign="top"><img src=".github/readme/exhibits/6.svg" width="100%" alt="An apartment in Brooklyn"><br><b>An apartment in Brooklyn</b><br><sub>Case three. Five chairs at the table, and you go from room to room.</sub></td>
</tr>
</table>

<img src=".github/readme/impacts.svg" width="100%" alt="">

## Three files in the cabinet

<table>
<tr>
<td width="33%" valign="top"><sub>November 1934</sub><br><b>The Last Note</b><br><br>The saxophone player of the Black Velvet is found strangled in his dressing room. A hundred and twenty people heard him play until 11:20.</td>
<td width="33%" valign="top"><sub>December 1934</sub><br><b>The Last Fare</b><br><br>The owner of a cab company is dead in the back of cab 27. The log says it was out on a fare. No driver will admit to driving it.</td>
<td width="33%" valign="top"><sub>January 1935</sub><br><b>The Last Sunday</b><br><br>A man falls from a fire escape in Brooklyn. The report says accident. His wife says otherwise, and the Captain gave her your address.</td>
</tr>
</table>

Close a file and the next one comes to you. How it comes depends on how you closed the one before.

## Put a record on

<div align="center">
<a href="https://codebyhaamza.github.io/projets/case-39/?disque"><img src=".github/readme/vinyl.svg" width="62%" alt="Click the record to listen"></a>
<br>
<sub>Click the record to listen</sub>
</div>

One track per case, and one for the end. Piano, double bass, saxophone, muted trumpet: every note is written and played by [a Python script](style/sources/musique.py), then scratched like an old record. Nothing sampled, nothing borrowed.

<img src=".github/readme/impacts.svg" width="100%" alt="">

## Open the case

The game isn't online. It runs at your place, and your investigation stays there.

**With Docker**, and nothing else to install:

```sh
git clone https://github.com/CodeByHaamza/case-39.git
cd case-39
make jouer
```

Then open <http://localhost:3000>. `make jouer` (*jouer* means *play*) draws the secret that signs your saved games, builds everything and starts it. `make down` turns the lights off. On Windows, run it from Git Bash.

**Without installing anything**, in a GitHub Codespace. Give it three minutes to warm up, the game opens by itself:

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/CodeByHaamza/case-39)

**To change the code**, with Node 24:

```sh
cd jeu
npm install
npm run dev
```

<details>
<summary><b>Languages, saves, phones, motion</b></summary>
<br>

- The game follows your browser's language. You can change it in the settings (the pack of cigarettes on the desk), even in the middle of a case.
- It saves by itself, in your browser. The settings can also give you a copy of your investigation, in a file.
- It plays with a mouse, a keyboard or a finger, from the smallest phone up.
- If your system asks for less motion, the game calms down: no flashes, nothing to catch in time.

</details>

**Rather play around a table?** Case one also exists on paper: cards, documents, character sheets and a booklet for the game master. The PDFs are with [the latest release](https://github.com/CodeByHaamza/case-39/releases/latest).

<img src=".github/readme/impacts.svg" width="100%" alt="">

## What it's made of

<img src=".github/readme/tools.svg" width="100%" alt="TypeScript, Next.js, React, React Flow, Python, Playwright, Vitest, Docker, Neo4j">

Every drawing, every note and every drop of rain comes out of the code in this repository.

- **The dev tools won't help you.** The browser only receives what you have found. The rest, culprit included, stays on the server until you accuse.
- **There is no database.** A saved game is the signed list of your moves. The server replays them all at each request, in about the time it takes to light a match.
- **Two engines keep an eye on each other.** The rules exist in TypeScript and in Python, and a test compares them over every possible game.
- **A case that can't be solved doesn't ship.** On every push, a checker proves there is one culprit, and only one, in the six languages. Thousands of imaginary players then tell whether it's fair.
- **About two thousand tests**, from the rules to a real browser. Thirty-three screens are compared pixel by pixel, and the main ones are checked for accessibility.
- **A graph looks for lies.** The case goes into Neo4j, which finds most of the contradictions without being told.

<details>
<summary><b>Where things are</b></summary>
<br>

| | |
|---|---|
| [`jeu/`](jeu/) | the game: Next.js and TypeScript (`src/moteur` is the rules, `src/ecran` is what you see) |
| [`affaire/`](affaire/) | the three cases, one JSON file per language. **Full of spoilers** |
| [`atelier/`](atelier/) | the workshop, in Python: the checker, the imaginary players, the documents, the paper kit |
| [`style/`](style/) | the scripts that draw the faces, the rooms and the cars, and compose the music |
| [`docs/`](docs/) | how it all works, in French. **The solutions are in there too** |

The code speaks French. It's part of the atmosphere.

</details>

<img src=".github/readme/impacts.svg" width="100%" alt="">

## Where the coat comes from

First of all, **Spider-Man Noir**. I've loved him since *Into the Spider-Verse*, and I read the comics for this one. The black and white, the single red, the collar turned up: that's him.

Then the rest of the dark side of the shelf: Hammett and Chandler for the voices, Agatha Christie for playing fair, the films of the forties for the blinds and the smoke, *Monkey Island* for walking around with a mouse, *Return of the Obra Dinn* for making you prove things three at a time.

There is also a drawer in the inspector's office, with a five-digit lock. I'm not saying anything else.

<table>
<tr>
<td align="center" valign="bottom"><img src=".github/readme/inspirations/comic.jpg" height="150" alt="Spider-Man Noir"><br><sub>The comics, <i>Spider-Man Noir</i> #1<br>© Marvel</sub></td>
<td align="center" valign="bottom"><img src=".github/readme/inspirations/spider-verse.jpg" height="150" alt="Spider-Man Noir"><br><sub>The <i>Spider-Verse</i> one, and his cube<br>© Marvel, Sony Pictures</sub></td>
<td align="center" valign="bottom"><img src=".github/readme/inspirations/street.jpg" height="150" alt="Spider-Man Noir"><br><sub>A street, a lamp, a coat<br>© Marvel, Sony Pictures</sub></td>
</tr>
</table>

## Help with the investigation

Found a thread that holds and that the game refuses? A clumsy sentence in your language? A bug? [Open an issue](https://github.com/CodeByHaamza/case-39/issues/new/choose). To write code, start with [CONTRIBUTING.md](CONTRIBUTING.md). No spoilers in the titles, please: somebody is still on case one.

## Who owns what

The **code** is under the [MIT License](LICENSE). The **story, the drawings and the music** are under [CC BY-NC-SA 4.0](LICENSE-CONTENT.txt): share them, change them, credit them, don't sell them. The fonts and the pictures that belong to others are listed in [NOTICE.md](NOTICE.md).

<div align="center">
<br>
<img src=".github/readme/office.svg" width="100%" alt="">

Story, drawings, music, code and cold coffee by **[CodeByHaamza](https://github.com/CodeByHaamza)**.

<sub><i>Go home, inspector. It's late. And take an umbrella, for once.</i></sub>

</div>
