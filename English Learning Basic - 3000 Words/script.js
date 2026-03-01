let wordsData = [];
        let allWordsData = [];
        let currentAudio = null;
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWYZ'.split('');

        // Initialize letter navigation
        function initLetterNav() {
            const nav = document.getElementById('letterNav');
            nav.innerHTML = '';

            letters.forEach(letter => {
                const btn = document.createElement('button');
                btn.className = 'letter-btn';
                btn.textContent = letter;
                btn.dataset.letter = letter;
                btn.addEventListener('click', () => loadLetterWords(letter, btn));
                nav.appendChild(btn);
            });
        }

        // Load words for specific letter
        async function loadLetterWords(letter, btnElement) {
            // Update active button
            document.querySelectorAll('.letter-btn').forEach(b => b.classList.remove('active'));
            document.getElementById('allWordsBtn').classList.remove('active');
            
            if (btnElement) {
                btnElement.classList.add('active');
            }

            // Update current letter display
            document.getElementById('currentLetter').textContent = `📖 Words starting with: ${letter}`;

            try {
                const response = await fetch(`${letter.toLowerCase()}.json`);
                if (!response.ok) {
                    throw new Error(`File ${letter.toLowerCase()}.json not found`);
                }
                const data = await response.json();
                wordsData = data.words || data;
                displayWords(wordsData);
                updateStats();
            } catch (error) {
                console.error('Error loading words:', error);
                document.getElementById('wordsContainer').innerHTML = 
                    `<div class="error">❌ Error loading ${letter}.json<br>${error.message}</div>`;
            }
        }

        // Load all words from all JSON files
        async function loadAllWords() {
            // Update active button
            document.querySelectorAll('.letter-btn').forEach(b => b.classList.remove('active'));
            document.getElementById('allWordsBtn').classList.add('active');

            // Update current letter display
            document.getElementById('currentLetter').textContent = `📚 All Words (A-Z)`;

            try {
                const allPromises = letters.map(letter => 
                    fetch(`${letter.toLowerCase()}.json`)
                        .then(response => response.ok ? response.json() : null)
                        .catch(() => null)
                );

                const results = await Promise.all(allPromises);
                
                allWordsData = [];
                results.forEach(data => {
                    if (data) {
                        const words = data.words || data;
                        allWordsData = allWordsData.concat(words);
                    }
                });

                wordsData = allWordsData;
                displayWords(wordsData);
                updateStats();
            } catch (error) {
                console.error('Error loading all words:', error);
                document.getElementById('wordsContainer').innerHTML = 
                    `<div class="error">❌ Error loading all words<br>${error.message}</div>`;
            }
        }

        // Display words in the grid
        function displayWords(words) {
            const container = document.getElementById('wordsContainer');
            container.innerHTML = '';

            if (!words || words.length === 0) {
                container.innerHTML = '<div class="loading">No words found</div>';
                return;
            }

            words.forEach((item, index) => {
                const wordCard = document.createElement('div');
                wordCard.className = 'word-card';
                wordCard.textContent = item.word.trim();
                wordCard.dataset.url = item.url.trim();
                wordCard.dataset.word = item.word.trim();
                
                wordCard.addEventListener('click', () => playAudio(wordCard));
                container.appendChild(wordCard);
            });
        }

        // Play audio for clicked word
        function playAudio(card) {
            // Remove playing class from all cards
            document.querySelectorAll('.word-card').forEach(c => c.classList.remove('playing'));
            
            // Stop any currently playing audio
            if (currentAudio) {
                currentAudio.pause();
                currentAudio.currentTime = 0;
            }

            // Add playing class to clicked card
            card.classList.add('playing');

            // Get audio URL
            const audioUrl = card.dataset.url;

            // Create and play audio
            currentAudio = new Audio(audioUrl);
            
            currentAudio.play().then(() => {
                // Show player info
                document.getElementById('playerInfo').classList.add('active');
                document.getElementById('currentWord').textContent = card.dataset.word;
            }).catch(error => {
                console.error('Error playing audio:', error);
                card.classList.remove('playing');
                alert('❌ Error playing audio. Please check the audio file URL.');
            });

            // Remove playing class when audio ends
            currentAudio.addEventListener('ended', () => {
                card.classList.remove('playing');
            });

            // Remove playing class if audio fails
            currentAudio.addEventListener('error', () => {
                card.classList.remove('playing');
            });
        }

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const filteredWords = wordsData.filter(item => 
                item.word.toLowerCase().includes(searchTerm)
            );
            displayWords(filteredWords);
            updateStats(filteredWords.length);
        });

        // Update statistics
        function updateStats(count = wordsData.length) {
            document.getElementById('stats').textContent = 
                `📚 Total Words: ${count} | Click any word to hear pronunciation`;
        }

        // Initialize
        document.addEventListener('DOMContentLoaded', () => {
            initLetterNav();
            // Optionally load 'A' by default
            // loadLetterWords('A', document.querySelector('[data-letter="A"]'));
        });