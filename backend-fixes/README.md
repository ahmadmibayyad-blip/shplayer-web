# Backend fixes: protected playlists

Your schema already has `isProtected`, and `/playList/get` returns it. The website hides
a playlist's URL whenever that flag is `true`. If a playlist still shows its URL, it was
saved with `isProtected: false`, which means the add/update code is not storing the flag.

Replace your existing controllers with these files. They keep the same `require` path for
the model. Your router lines stay as they are:

| File | Route | What it fixes |
|---|---|---|
| `addPlayList.js` | `POST /playList/add` | Saves `isProtected` and `password` (the website sends `{ name, url, isProtected, password }`). Rejects a protected playlist that has no password. |
| `updatePlayList.js` | `PUT /playList/update/:id` | Saves `isProtected`. Turning protection on requires a password. Turning it off deletes the password. Only the owner can edit. |
| `checkPassword.js` | `POST /playList/checkPassword/:id` | Same checks as before, plus: only the owner can check, and on success it returns the playlist (without its password) so the edit page gets the URL. |

None of the responses include the password.

## Fixing playlists saved before this change
A playlist saved before the fix has `isProtected: false` in the database. After deploying,
open it on the website, switch **Protected Playlist** on, enter a password and save.

## Optional, stronger protection
The website only *hides* the URL of a protected playlist; `/playList/get` still sends it.
To keep it out of the browser completely, blank it in `getPlayList.js`:

```js
const allPlaylists = await playlistModel.find({ userId }).select('-password').sort({ _id: -1 }).lean()
const safe = allPlaylists.map(p => (p.isProtected ? { ...p, url: '' } : p))
return res.json({ message: 'Playlist fetched successfully', allPlaylists: safe })
```

**Only do this if the TV app does not load playlists through `/playList/get`.** Otherwise
protected playlists would stop playing on the TV.

Passwords are stored and compared as plain text, as before. Hashing them would also
require changing the TV app, so that was left as is.
