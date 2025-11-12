// app.js: controla reproducción, mute, solo y volumen por pista
document.addEventListener('DOMContentLoaded', () => {
    const playAllBtn = document.getElementById('playAll');
    const stopAllBtn = document.getElementById('stopAll');
    const tracks = Array.from(document.querySelectorAll('.track'));

    function getAudio(trackEl) { return trackEl.querySelector('.audio'); }

    // Per-track wiring
    tracks.forEach(track => {
        const audio = getAudio(track);
        const playToggle = track.querySelector('.playToggle');
        const muteCheckbox = track.querySelector('.mute');
        // HTML usa a classe 'somente' para o botão Solo (apenas)
        const soloBtn = track.querySelector('.somente');
        const volume = track.querySelector('.volume');

        // Play/pause per track
        playToggle.addEventListener('click', () => {
            if (audio.paused) {
                audio.play();
                playToggle.textContent = 'Pausar';
                track.classList.add('active');
            } else {
                audio.pause();
                playToggle.textContent = 'Tocar';
                track.classList.remove('active');
            }
        });

        // Mute checkbox
        muteCheckbox.addEventListener('change', () => {
            audio.muted = muteCheckbox.checked;
        });

        // Solo behaviour: toggle solo class; when any solo active, non-solo tracks are muted
        soloBtn.addEventListener('click', () => {
            const isSoloing = track.classList.toggle('soloing');
            updateSoloStates();
        });

        // Volume slider
        volume.addEventListener('input', () => {
            audio.volume = parseFloat(volume.value);
        });

        // When audio ends, update UI
        audio.addEventListener('ended', () => {
            playToggle.textContent = 'Tocar';
            track.classList.remove('active');
        });
    });

    function updateSoloStates() {
        const soloingTracks = tracks.filter(t => t.classList.contains('soloing'));
        if (soloingTracks.length > 0) {
            tracks.forEach(t => {
                const audio = getAudio(t);
                if (t.classList.contains('soloing')) {
                    audio.muted = false;
                } else {
                    audio.muted = true;
                }
            });
        } else {
            // No solos: restore mute checkboxes
            tracks.forEach(t => {
                const audio = getAudio(t);
                const muteCheckbox = t.querySelector('.mute');
                audio.muted = muteCheckbox.checked;
            });
        }
    }

    // Global play: try to start all audios close together
    playAllBtn.addEventListener('click', async () => {
        // Reset to start for consistent listening
        tracks.forEach(t => {
            const audio = getAudio(t);
            try { audio.currentTime = 0; } catch (e) { }
        });
        // Play each; browsers may block without user gesture, but this is triggered by click
        for (const t of tracks) {
            const audio = getAudio(t);
            try { await audio.play(); t.classList.add('active'); t.querySelector('.playToggle').textContent = 'Pausar'; } catch (e) { /* ignore */ }
        }
    });

    stopAllBtn.addEventListener('click', () => {
        tracks.forEach(t => {
            const audio = getAudio(t);
            audio.pause();
            try { audio.currentTime = 0; } catch (e) { }
            t.classList.remove('active');
            t.querySelector('.playToggle').textContent = 'Tocar';
        });
    });

    // Keep solo state synced if user toggles mute checkboxes when solos exist
    document.addEventListener('change', (e) => {
        if (e.target && e.target.classList && e.target.classList.contains('mute')) {
            updateSoloStates();
        }
    });
});
