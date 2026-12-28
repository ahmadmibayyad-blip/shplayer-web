const playlistModel = require('../../../../DB/models/playlist.model')

// POST /playList/add   body: { name, url, isProtected, password }
const addPlayList = async (req, res) => {
    const userId = req.userData._id
    const { name, url, password } = req.body
    const isProtected = req.body.isProtected === true || req.body.isProtected === 'true'

    try {
        if (!name || !url) {
            return res.status(400).json({ message: 'Playlist name and URL are required' })
        }
        if (isProtected && !password) {
            return res.status(400).json({ message: 'Password is required for protected playlists' })
        }

        const playlist = await playlistModel.create({
            name,
            url,
            userId,
            isProtected,
            // Only store a password when the playlist is protected
            password: isProtected ? password : undefined,
        })

        const { password: _hidden, ...safe } = playlist.toObject()
        return res.status(201).json({ message: 'Playlist added successfully', playlist: safe })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: 'Server error' })
    }
}

module.exports = addPlayList
