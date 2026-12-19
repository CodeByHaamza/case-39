# Security

The game keeps no account and no database: a saved game is a signed list of actions, kept by the player's browser.

What we want to hear about, in private:

- a way to forge a signed game without `CASE39_SECRET`, or to read that secret;
- a way to make the server send a card, a place or an ending the player has not found;
- a way to make the server crash, or run something that is not the game.

Use [**Report a vulnerability**](https://github.com/CodeByHaamza/case-39/security/advisories/new). Please do not open a public issue for these. You will get an answer within a week.

Replaying an old copy of your own game is known, and accepted: you are only cheating yourself.

Only the latest version is fixed.
