const playlistModel = require('../../../../DB/models/playlist.model')

// POST /playList/checkPassword/:id   body: { password }
const checkPassword = async (req, res) => {
    const { id } = req.params
    const { password } = req.body

    try {
        // Only the owner of the playlist may check its password
        const playlist = await playlistModel.findOne({ _id: id, userId: req.userData._id })

        if (!playlist) {
            return res.status(404).json({ message: 'Playlist not found' })
        }

        if (!playlist.isProtected) {
            return res.status(400).json({ message: 'Playlist is not password protected' })
        }

        if (password && password === playlist.password) {
            // Send the playlist back (without its password) so the edit page gets its URL
            const { password: _hidden, ...safe } = playlist.toObject()
            return res.json({ message: 'Password is correct', playlist: safe })
        }

        return res.status(400).json({ message: 'Incorrect password' })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: 'Server error' })
    }
}

module.exports = checkPassword
