const playlistModel = require('../../../../DB/models/playlist.model')

// PUT /playList/update/:id   body: { name, url, isProtected, password }
const updatePlayList = async (req, res) => {
    const userId = req.userData._id
    const { id } = req.params
    const { name, url, password } = req.body

    try {
        const playlist = await playlistModel.findOne({ _id: id, userId })
        if (!playlist) {
            return res.status(404).json({ message: 'Playlist not found' })
        }

        if (name !== undefined) playlist.name = name
        if (url !== undefined && url !== '') playlist.url = url

        if (req.body.isProtected !== undefined) {
            const isProtected = req.body.isProtected === true || req.body.isProtected === 'true'
            if (isProtected) {
                // Turning protection on (or changing the password) needs a password,
                // unless the playlist already has one.
                if (password) playlist.password = password
                else if (!playlist.password) {
                    return res.status(400).json({ message: 'Password is required for protected playlists' })
                }
                playlist.isProtected = true
            } else {
                // Turning protection off removes the password
                playlist.isProtected = false
                playlist.password = undefined
            }
        }

        await playlist.save()

        const { password: _hidden, ...safe } = playlist.toObject()
        return res.json({ message: 'Playlist updated successfully', playlist: safe })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: 'Server error' })
    }
}

module.exports = updatePlayList
