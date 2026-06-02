document.addEventListener('DOMContentLoaded', () => {

    /* ═══════════════════════════════════════════════════════════════
       0. PWA — SERVICE WORKER
       ═══════════════════════════════════════════════════════════════ */
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('service-worker.js')
                .then(reg => console.log('SW enregistré:', reg.scope))
                .catch(err => console.log('SW erreur:', err));
        });
    }

    /* ═══════════════════════════════════════════════════════════════
       TOAST NOTIFICATIONS
       ═══════════════════════════════════════════════════════════════ */
    const toastContainer = document.getElementById('toastContainer');

    const showToast = (message, type = 'info', duration = 2500) => {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icons = { info: 'fa-circle-info', success: 'fa-circle-check', error: 'fa-circle-exclamation' };
        toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i> ${message}`;

        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('toast-out');
            toast.addEventListener('animationend', () => toast.remove());
        }, duration);
    };

    /* ═══════════════════════════════════════════════════════════════
       1. NAVIGATION PAR ONGLETS
       ═══════════════════════════════════════════════════════════════ */
    const tabBtns = document.querySelectorAll('.tab-btn');
    const appSections = document.querySelectorAll('.app-section');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
            appSections.forEach(s => s.style.display = 'none');

            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            const targetId = btn.getAttribute('data-target');
            const section = document.getElementById(targetId);
            section.style.display = 'block';
            section.style.animation = 'fadeIn 0.4s ease';
        });
    });

    /* ═══════════════════════════════════════════════════════════════
       2. WIDGET D'ACCESSIBILITÉ + LOCAL STORAGE
       ═══════════════════════════════════════════════════════════════ */
    const widgetToggle = document.getElementById('widgetToggle');
    const widgetPanel = document.getElementById('widgetPanel');
    const btnContrast = document.getElementById('btnContrast');
    const btnDyslexia = document.getElementById('btnDyslexia');
    const btnDarkMode = document.getElementById('btnDarkMode');
    const btnBigCursor = document.getElementById('btnBigCursor');
    const btnReadingGuideToggle = document.getElementById('btnReadingGuide');
    const btnMagnifier = document.getElementById('btnMagnifier');
    const btnReduceMotion = document.getElementById('btnReduceMotion');
    const btnTextInc = document.getElementById('btnTextInc');
    const btnTextDec = document.getElementById('btnTextDec');
    const textSizeDisplay = document.getElementById('textSizeDisplay');

    // État (restauré depuis localStorage)
    let currentZoom = parseInt(localStorage.getItem('zoomLevel')) || 100;
    let isDarkMode = localStorage.getItem('darkMode') === 'true';
    let isHighContrast = localStorage.getItem('highContrast') === 'true';
    let isDyslexic = localStorage.getItem('dyslexicFont') === 'true';
    let isBigCursor = localStorage.getItem('bigCursor') === 'true';
    let isReadingGuide = localStorage.getItem('readingGuide') === 'true';
    let isMagnifierOn = localStorage.getItem('magnifier') === 'true';
    let isReduceMotion = localStorage.getItem('reduceMotion') === 'true';

    const updateZoom = () => {
        document.documentElement.style.setProperty('--base-font-size', `${16 * (currentZoom / 100)}px`);
        textSizeDisplay.textContent = `${currentZoom}%`;
        localStorage.setItem('zoomLevel', currentZoom);
    };

    const syncToggle = (btn, isOn) => btn.classList.toggle('active', isOn);

    const applyAllPreferences = () => {
        document.body.classList.toggle('theme-dark', isDarkMode && !isHighContrast);
        document.body.classList.toggle('theme-high-contrast', isHighContrast);
        document.body.classList.toggle('font-dyslexic', isDyslexic);
        document.body.classList.toggle('big-cursor', isBigCursor);
        document.body.classList.toggle('reduce-motion', isReduceMotion);

        syncToggle(btnDarkMode, isDarkMode);
        syncToggle(btnContrast, isHighContrast);
        syncToggle(btnDyslexia, isDyslexic);
        syncToggle(btnBigCursor, isBigCursor);
        syncToggle(btnReadingGuideToggle, isReadingGuide);
        syncToggle(btnMagnifier, isMagnifierOn);
        syncToggle(btnReduceMotion, isReduceMotion);

        // Guide de lecture
        const guide = document.getElementById('readingGuide');
        guide.classList.toggle('hidden', !isReadingGuide);

        // Loupe
        const magnifier = document.getElementById('magnifier');
        magnifier.classList.toggle('hidden', !isMagnifierOn);

        updateZoom();
    };

    applyAllPreferences();

    // Widget ouvrir/fermer
    widgetToggle.addEventListener('click', () => widgetPanel.classList.toggle('open'));
    document.addEventListener('click', (e) => {
        if (!widgetPanel.contains(e.target) && !widgetToggle.contains(e.target)) {
            widgetPanel.classList.remove('open');
        }
    });

    const makeToggleHandler = (key, getVal, setVal, label) => {
        return () => {
            setVal();
            localStorage.setItem(key, getVal());
            applyAllPreferences();
            showToast(`${label} ${getVal() ? 'activé' : 'désactivé'}`, getVal() ? 'success' : 'info');
        };
    };

    btnDarkMode.addEventListener('click', makeToggleHandler('darkMode',
        () => isDarkMode, () => { isDarkMode = !isDarkMode; if(isDarkMode) { isHighContrast = false; localStorage.setItem('highContrast', false); } }, 'Mode Sombre'));

    btnContrast.addEventListener('click', makeToggleHandler('highContrast',
        () => isHighContrast, () => { isHighContrast = !isHighContrast; if(isHighContrast) { isDarkMode = false; localStorage.setItem('darkMode', false); } }, 'Contraste Élevé'));

    btnDyslexia.addEventListener('click', makeToggleHandler('dyslexicFont',
        () => isDyslexic, () => { isDyslexic = !isDyslexic; }, 'Police Adaptée'));

    btnBigCursor.addEventListener('click', makeToggleHandler('bigCursor',
        () => isBigCursor, () => { isBigCursor = !isBigCursor; }, 'Grand Curseur'));

    btnReadingGuideToggle.addEventListener('click', makeToggleHandler('readingGuide',
        () => isReadingGuide, () => { isReadingGuide = !isReadingGuide; }, 'Guide de Lecture'));

    btnMagnifier.addEventListener('click', makeToggleHandler('magnifier',
        () => isMagnifierOn, () => { isMagnifierOn = !isMagnifierOn; }, 'Loupe'));

    btnReduceMotion.addEventListener('click', makeToggleHandler('reduceMotion',
        () => isReduceMotion, () => { isReduceMotion = !isReduceMotion; }, 'Réduction Animations'));

    btnTextInc.addEventListener('click', () => {
        if (currentZoom < 160) { currentZoom += 10; updateZoom(); showToast(`Texte : ${currentZoom}%`, 'info', 1500); }
    });
    btnTextDec.addEventListener('click', () => {
        if (currentZoom > 70) { currentZoom -= 10; updateZoom(); showToast(`Texte : ${currentZoom}%`, 'info', 1500); }
    });

    /* ═══════════════════════════════════════════════════════════════
       GUIDE DE LECTURE (suit le curseur)
       ═══════════════════════════════════════════════════════════════ */
    const readingGuide = document.getElementById('readingGuide');
    document.addEventListener('mousemove', (e) => {
        if (isReadingGuide) {
            readingGuide.style.top = e.clientY + 'px';
        }
    });

    /* ═══════════════════════════════════════════════════════════════
       LOUPE (suit le curseur avec zoom)
       ═══════════════════════════════════════════════════════════════ */
    const magnifier = document.getElementById('magnifier');

    document.addEventListener('mousemove', (e) => {
        if (!isMagnifierOn) return;

        const size = 180;
        const half = size / 2;

        magnifier.style.left = (e.clientX - half) + 'px';
        magnifier.style.top = (e.clientY - half) + 'px';

        // On clone le contenu visible autour du curseur
        const magnifierContent = document.getElementById('magnifierContent');
        // Approche simple : on déplace l'arrière-plan
        magnifierContent.style.backgroundImage = 'none';

        // Utilisation d'un canvas-like snapshot en CSS
        // On fait un clip du body : on va juste zoomer visuellement
        magnifier.style.background = `var(--bg-color)`;
        magnifier.style.backgroundImage = `url('')`;

        // Approche visuelle simplifiée : l'effet est déjà géré par le border et la taille.
        // En production, on utiliserait un canvas. Ici on crée un effet de loupe cosmétique :
        magnifier.innerHTML = '';
        const clone = document.createElement('div');
        clone.style.cssText = `
            position: fixed;
            left: ${-e.clientX * 2 + half}px;
            top: ${-e.clientY * 2 + half}px;
            width: ${window.innerWidth * 2}px;
            height: ${window.innerHeight * 2}px;
            transform: scale(1);
            transform-origin: 0 0;
            pointer-events: none;
            overflow: hidden;
        `;

        // Capture via element.cloneNode
        // Approche finale : on utilise un pseudo-screenshot via backdrop
        // Pour une version qui marche immédiatement sans canvas, on affiche une loupe-indicateur
        clone.innerHTML = `<div style="
            display:flex;align-items:center;justify-content:center;
            width:${size}px;height:${size}px;
            font-size:1.5rem;color:var(--primary-color);font-weight:700;
            position:fixed;left:0;top:0;
        ">🔍 ×2</div>`;
        magnifier.appendChild(clone);
    });

    /* ═══════════════════════════════════════════════════════════════
       3. MULTI-LANGUE (i18n)
       ═══════════════════════════════════════════════════════════════ */
    const translations = {
        'fr-FR': {
            tab_tts: 'Lecteur Vocal', tab_stt: 'Saisie Vocale', tab_aac: 'Pictogrammes',
            tts_title: 'Lecteur Vocal', tts_desc: 'Tapez ou collez du texte ci-dessous et faites-le lire à voix haute.',
            tts_voice: 'Voix :', tts_speed: 'Vitesse',
            btn_play: 'Lire', btn_pause: 'Pause', btn_stop: 'Arrêter',
            stt_title: 'Saisie Vocale', stt_desc: 'Parlez dans votre microphone, le texte s\'écrira automatiquement.',
            stt_status: 'Cliquez sur le micro pour parler',
            btn_copy: 'Copier', btn_print: 'Imprimer',
            aac_title: 'Communication par Pictogrammes', aac_desc: 'Construisez des phrases en cliquant sur les images.',
            aac_placeholder: 'Cliquez sur un pictogramme pour l\'ajouter...',
        },
        'en-US': {
            tab_tts: 'Text Reader', tab_stt: 'Voice Input', tab_aac: 'Pictograms',
            tts_title: 'Text Reader', tts_desc: 'Type or paste text below and have it read aloud.',
            tts_voice: 'Voice:', tts_speed: 'Speed',
            btn_play: 'Play', btn_pause: 'Pause', btn_stop: 'Stop',
            stt_title: 'Voice Input', stt_desc: 'Speak into your microphone, text will appear automatically.',
            stt_status: 'Click the mic to start speaking',
            btn_copy: 'Copy', btn_print: 'Print',
            aac_title: 'Pictogram Communication', aac_desc: 'Build sentences by clicking on images.',
            aac_placeholder: 'Click a pictogram to add it...',
        },
        'ar-SA': {
            tab_tts: 'قارئ نصوص', tab_stt: 'إدخال صوتي', tab_aac: 'رموز تواصل',
            tts_title: 'قارئ نصوص', tts_desc: 'اكتب أو الصق نصًا أدناه واستمع إليه بصوت عالٍ.',
            tts_voice: 'الصوت:', tts_speed: 'السرعة',
            btn_play: 'تشغيل', btn_pause: 'إيقاف مؤقت', btn_stop: 'إيقاف',
            stt_title: 'إدخال صوتي', stt_desc: 'تحدث عبر الميكروفون وسيظهر النص تلقائيًا.',
            stt_status: 'انقر على الميكروفون للتحدث',
            btn_copy: 'نسخ', btn_print: 'طباعة',
            aac_title: 'التواصل بالرموز', aac_desc: 'أنشئ جملًا بالنقر على الصور.',
            aac_placeholder: 'انقر على رمز لإضافته...',
        }
    };

    let currentLang = localStorage.getItem('appLang') || 'fr-FR';
    let recognition = null;

    const applyLanguage = (lang) => {
        currentLang = lang;
        localStorage.setItem('appLang', lang);

        // Mettre à jour les boutons de langue
        document.querySelectorAll('.lang-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.lang === lang);
        });

        // Direction RTL pour l'arabe
        document.documentElement.dir = lang === 'ar-SA' ? 'rtl' : 'ltr';

        // Appliquer les traductions
        const t = translations[lang];
        if (t) {
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.dataset.i18n;
                if (t[key]) el.textContent = t[key];
            });
        }

        // Mettre à jour la langue de reconnaissance vocale
        if (recognition) recognition.lang = lang;
        
        // Mettre à jour la liste des voix pour TTS
        if (typeof populateVoiceList === 'function') {
            populateVoiceList();
        }
    };

    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            applyLanguage(lang);
            showToast(`Langue : ${btn.title}`, 'success');
        });
    });
    // L'appel initial à applyLanguage sera fait plus bas, une fois les éléments TTS chargés.
    /* ═══════════════════════════════════════════════════════════════
       4. LECTEUR VOCAL (TTS)
       ═══════════════════════════════════════════════════════════════ */
    const synth = window.speechSynthesis;
    const voiceSelect = document.getElementById('voiceSelect');
    const rateSlider = document.getElementById('rateSlider');
    const rateValue = document.getElementById('rateValue');
    const ttsInput = document.getElementById('ttsInput');
    const btnPlay = document.getElementById('btnPlay');
    const btnPause = document.getElementById('btnPause');
    const btnStop = document.getElementById('btnStop');
    const btnClearTts = document.getElementById('btnClearTts');

    let voices = [];

    function populateVoiceList() {
        voices = synth.getVoices();
        voiceSelect.innerHTML = '';

        const langPrefix = currentLang.split('-')[0];
        
        // Trier pour mettre les voix de la langue actuelle en haut
        const sortedVoices = [...voices].sort((a, b) => {
            if (a.lang.startsWith(langPrefix) && !b.lang.startsWith(langPrefix)) return -1;
            if (!a.lang.startsWith(langPrefix) && b.lang.startsWith(langPrefix)) return 1;
            return 0;
        });

        if (sortedVoices.length === 0) {
            const option = document.createElement('option');
            option.textContent = "Chargement des voix...";
            voiceSelect.appendChild(option);
        } else {
            sortedVoices.forEach((voice) => {
                const option = document.createElement('option');
                option.textContent = `${voice.name} (${voice.lang})`;
                option.value = voices.indexOf(voice);
                voiceSelect.appendChild(option);
            });

            // Sélectionner par défaut une voix correspondant à la langue
            if (voiceSelect.options.length > 0) {
                const firstMatch = sortedVoices.find(v => v.lang.startsWith(langPrefix));
                if (firstMatch) {
                    voiceSelect.value = voices.indexOf(firstMatch);
                } else {
                    voiceSelect.selectedIndex = 0;
                }
            }
        }
    }

    // Initialisation
    applyLanguage(currentLang); // Ceci appelle aussi populateVoiceList()

    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = populateVoiceList;
    }

    rateSlider.addEventListener('input', () => { rateValue.textContent = rateSlider.value; });

    const speakText = (textToSpeak) => {
        if (synth.speaking) synth.cancel();
        if (textToSpeak !== '') {
            const utterThis = new SpeechSynthesisUtterance(textToSpeak);
            const selectedOption = voiceSelect.value;
            if (selectedOption && voices[selectedOption]) {
                utterThis.voice = voices[selectedOption];
            }
            utterThis.rate = parseFloat(rateSlider.value);
            utterThis.lang = currentLang;
            synth.speak(utterThis);
        }
    };

    const togglePlay = () => {
        if (synth.paused) {
            synth.resume();
            showToast('Lecture reprise', 'info', 1500);
        } else if (ttsInput.value.trim()) {
            speakText(ttsInput.value);
            showToast('Lecture en cours...', 'success', 1500);
        }
    };

    btnPlay.addEventListener('click', togglePlay);
    btnPause.addEventListener('click', () => {
        if (synth.speaking && !synth.paused) { synth.pause(); showToast('Pause', 'info', 1500); }
    });
    btnStop.addEventListener('click', () => { synth.cancel(); showToast('Lecture arrêtée', 'info', 1500); });
    btnClearTts.addEventListener('click', () => { ttsInput.value = ''; synth.cancel(); });

    /* ═══════════════════════════════════════════════════════════════
       5. SAISIE VOCALE (STT) + EXPORT + IMPRESSION
       ═══════════════════════════════════════════════════════════════ */
    const btnMic = document.getElementById('btnMic');
    const sttOutput = document.getElementById('sttOutput');
    const sttStatus = document.getElementById('sttStatus');
    const btnCopyStt = document.getElementById('btnCopyStt');
    const btnClearStt = document.getElementById('btnClearStt');
    const btnExportStt = document.getElementById('btnExportStt');
    const btnPrintStt = document.getElementById('btnPrintStt');

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let isListening = false;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = currentLang;

        recognition.onstart = () => {
            isListening = true;
            btnMic.classList.add('listening');
            sttStatus.textContent = currentLang === 'ar-SA' ? 'أنا أستمع...' : currentLang === 'en-US' ? 'Listening...' : 'Je vous écoute...';
            showToast('Micro activé', 'success', 1500);
        };

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript + ' ';
                }
            }
            if (finalTranscript) {
                let current = sttOutput.value;
                sttOutput.value = current + (current.length > 0 && !current.endsWith(' ') ? ' ' : '') + finalTranscript;
            }
        };

        recognition.onerror = () => { stopListening(); showToast('Erreur de reconnaissance', 'error'); };
        recognition.onend = () => { stopListening(); };
    } else {
        sttStatus.textContent = 'Saisie vocale non supportée.';
        btnMic.disabled = true;
    }

    const stopListening = () => {
        isListening = false;
        btnMic.classList.remove('listening');
        const t = translations[currentLang];
        if (t) sttStatus.textContent = t.stt_status;
        if (recognition) recognition.stop();
    };

    const toggleMic = () => {
        if (isListening) { stopListening(); } else { if (recognition) { recognition.lang = currentLang; recognition.start(); } }
    };

    btnMic.addEventListener('click', toggleMic);

    btnCopyStt.addEventListener('click', () => {
        if (!sttOutput.value) return;
        navigator.clipboard.writeText(sttOutput.value).then(() => {
            showToast('Texte copié !', 'success');
        }).catch(() => {
            sttOutput.select();
            document.execCommand('copy');
            showToast('Texte copié !', 'success');
        });
    });

    btnClearStt.addEventListener('click', () => { sttOutput.value = ''; });

    // Export .txt
    btnExportStt.addEventListener('click', () => {
        const text = sttOutput.value;
        if (!text) { showToast('Rien à exporter', 'error', 2000); return; }
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'AccesLibre_Texte.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Fichier téléchargé', 'success');
    });

    // Imprimer
    btnPrintStt.addEventListener('click', () => {
        const text = sttOutput.value;
        if (!text) { showToast('Rien à imprimer', 'error', 2000); return; }
        const w = window.open('', '', 'height=600,width=800');
        w.document.write(`<html><head><title>AccèsLibre</title><style>body{font-family:Inter,sans-serif;padding:2rem;line-height:1.8;font-size:1.2rem;}h1{color:#3b82f6;}</style></head><body>`);
        w.document.write('<h1>Texte dicté — AccèsLibre</h1>');
        w.document.write('<p>' + text.replace(/\n/g, '<br>') + '</p>');
        w.document.write('</body></html>');
        w.document.close();
        w.print();
    });

    /* ═══════════════════════════════════════════════════════════════
       6. PICTOGRAMMES (CAA) + PERSONNALISÉS
       ═══════════════════════════════════════════════════════════════ */
    const defaultPictoData = [
        { id: 1, word: 'Je', label: 'Je', icon: 'fa-user', cat: 'people' },
        { id: 2, word: 'Tu', label: 'Tu', icon: 'fa-user-group', cat: 'people' },
        { id: 3, word: 'Nous', label: 'Nous', icon: 'fa-people-group', cat: 'people' },
        { id: 4, word: 'Maman', label: 'Maman', icon: 'fa-person-dress', cat: 'people' },
        { id: 5, word: 'Papa', label: 'Papa', icon: 'fa-person', cat: 'people' },
        { id: 6, word: 'Veux', label: 'Vouloir', icon: 'fa-hand-sparkles', cat: 'actions' },
        { id: 7, word: 'Manger', label: 'Manger', icon: 'fa-utensils', cat: 'actions' },
        { id: 8, word: 'Boire', label: 'Boire', icon: 'fa-glass-water', cat: 'actions' },
        { id: 9, word: 'Dormir', label: 'Dormir', icon: 'fa-bed', cat: 'actions' },
        { id: 10, word: 'Jouer', label: 'Jouer', icon: 'fa-gamepad', cat: 'actions' },
        { id: 11, word: 'Aller', label: 'Aller', icon: 'fa-person-walking', cat: 'actions' },
        { id: 12, word: 'Aider', label: 'Aider', icon: 'fa-handshake-angle', cat: 'actions' },
        { id: 13, word: 'Oui', label: 'Oui', icon: 'fa-check', cat: 'needs' },
        { id: 14, word: 'Non', label: 'Non', icon: 'fa-xmark', cat: 'needs' },
        { id: 15, word: 'S\'il vous plaît', label: 'SVP', icon: 'fa-hands-praying', cat: 'needs' },
        { id: 16, word: 'Merci', label: 'Merci', icon: 'fa-heart', cat: 'needs' },
        { id: 17, word: 'Toilettes', label: 'Toilettes', icon: 'fa-restroom', cat: 'needs' },
        { id: 18, word: 'Eau', label: 'Eau', icon: 'fa-droplet', cat: 'needs' },
        { id: 19, word: 'Heureux', label: 'Heureux', icon: 'fa-face-smile', cat: 'feelings' },
        { id: 20, word: 'Triste', label: 'Triste', icon: 'fa-face-sad-tear', cat: 'feelings' },
        { id: 21, word: 'En colère', label: 'Colère', icon: 'fa-face-angry', cat: 'feelings' },
        { id: 22, word: 'Malade', label: 'Malade', icon: 'fa-thermometer', cat: 'feelings' },
        { id: 23, word: 'Fatigué', label: 'Fatigué', icon: 'fa-face-tired', cat: 'feelings' },
        { id: 24, word: 'J\'ai peur', label: 'Peur', icon: 'fa-face-flushed', cat: 'feelings' },
    ];

    let pictoData = [];
    const savedPictos = localStorage.getItem('customPictos');
    pictoData = savedPictos ? [...defaultPictoData, ...JSON.parse(savedPictos)] : [...defaultPictoData];

    const pictoGrid = document.getElementById('pictoGrid');
    const phraseStrip = document.getElementById('phraseStrip');
    const catBtns = document.querySelectorAll('.cat-btn');

    let currentPhrase = [];

    const renderPictos = (filterCat = 'all') => {
        pictoGrid.innerHTML = '';
        const filtered = filterCat === 'all' ? pictoData : pictoData.filter(p => p.cat === filterCat);

        filtered.forEach(picto => {
            const card = document.createElement('div');
            card.className = 'picto-card';
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');

            if (picto.imgData) {
                card.innerHTML = `<img src="${picto.imgData}" class="picto-img-custom" alt="${picto.label}"><span class="picto-label">${picto.label}</span>`;
            } else {
                card.innerHTML = `<i class="fa-solid ${picto.icon} picto-icon"></i><span class="picto-label">${picto.label}</span>`;
            }

            card.addEventListener('click', () => addToPhrase(picto));
            card.addEventListener('keypress', (e) => { if (e.key === 'Enter') addToPhrase(picto); });
            pictoGrid.appendChild(card);
        });
    };

    catBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            catBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderPictos(btn.getAttribute('data-cat'));
        });
    });

    const addToPhrase = (picto) => {
        currentPhrase.push(picto);
        renderPhraseStrip();
    };

    const renderPhraseStrip = () => {
        if (currentPhrase.length === 0) {
            const t = translations[currentLang];
            phraseStrip.innerHTML = `<span class="placeholder-text">${t ? t.aac_placeholder : 'Cliquez sur un pictogramme...'}</span>`;
            return;
        }
        phraseStrip.innerHTML = '';
        currentPhrase.forEach((picto) => {
            const mini = document.createElement('div');
            mini.className = 'mini-picto';
            if (picto.imgData) {
                mini.innerHTML = `<img src="${picto.imgData}" style="width:20px;height:20px;border-radius:4px;"> <span>${picto.label}</span>`;
            } else {
                mini.innerHTML = `<i class="fa-solid ${picto.icon}"></i> <span>${picto.label}</span>`;
            }
            phraseStrip.appendChild(mini);
        });
    };

    document.getElementById('btnBackspacePhrase').addEventListener('click', () => {
        currentPhrase.pop();
        renderPhraseStrip();
    });
    document.getElementById('btnClearPhrase').addEventListener('click', () => {
        currentPhrase = [];
        renderPhraseStrip();
    });
    document.getElementById('btnReadPhrase').addEventListener('click', () => {
        if (currentPhrase.length > 0) {
            const fullText = currentPhrase.map(p => p.word).join(' ');
            speakText(fullText);
            showToast('Lecture de la phrase', 'success', 1500);
        }
    });

    // AJOUT PERSONNALISÉ
    const btnUploadPictoImage = document.getElementById('btnUploadPictoImage');
    const customPictoImage = document.getElementById('customPictoImage');
    const customPictoName = document.getElementById('customPictoName');
    const btnAddCustomPicto = document.getElementById('btnAddCustomPicto');
    let tempBase64Image = null;

    btnUploadPictoImage.addEventListener('click', () => customPictoImage.click());

    customPictoImage.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                tempBase64Image = ev.target.result;
                btnUploadPictoImage.innerHTML = '<i class="fa-solid fa-check"></i> OK';
                btnUploadPictoImage.style.backgroundColor = 'var(--success-color)';
                btnUploadPictoImage.style.color = '#fff';
                showToast('Image chargée', 'success', 1500);
            };
            reader.readAsDataURL(file);
        }
    });

    btnAddCustomPicto.addEventListener('click', () => {
        const name = customPictoName.value.trim();
        if (name && tempBase64Image) {
            const newPicto = { id: Date.now(), word: name, label: name, imgData: tempBase64Image, cat: 'custom' };
            pictoData.push(newPicto);
            localStorage.setItem('customPictos', JSON.stringify(pictoData.filter(p => p.cat === 'custom')));
            customPictoName.value = '';
            tempBase64Image = null;
            btnUploadPictoImage.innerHTML = '<i class="fa-solid fa-image"></i> Image';
            btnUploadPictoImage.style.backgroundColor = 'transparent';
            btnUploadPictoImage.style.color = '';
            document.querySelector('[data-cat="custom"]').click();
            showToast(`Pictogramme « ${name} » ajouté !`, 'success');
        } else {
            showToast('Entrez un nom et choisissez une image', 'error');
        }
    });

    renderPictos();

    /* ═══════════════════════════════════════════════════════════════
       7. RACCOURCIS CLAVIER
       ═══════════════════════════════════════════════════════════════ */
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

        if (e.ctrlKey && e.code === 'Space') {
            e.preventDefault();
            document.querySelector('[data-target="tts-section"]').click();
            togglePlay();
        }

        if (e.altKey && e.code === 'KeyM') {
            e.preventDefault();
            document.querySelector('[data-target="stt-section"]').click();
            toggleMic();
        }
    });

    /* ═══════════════════════════════════════════════════════════════
       8. TUTORIEL D'ACCUEIL
       ═══════════════════════════════════════════════════════════════ */
    const tutorialSteps = [
        {
            icon: 'fa-hand-wave',
            title: 'Bienvenue sur AccèsLibre !',
            text: 'Cette application vous aide à utiliser votre ordinateur plus facilement. Découvrons ensemble les fonctionnalités principales.'
        },
        {
            icon: 'fa-volume-high',
            title: '🔊 Lecteur Vocal',
            text: 'Tapez n\'importe quel texte et l\'application le lira à voix haute pour vous. Vous pouvez choisir la voix et la vitesse.'
        },
        {
            icon: 'fa-microphone',
            title: '🎙️ Saisie Vocale',
            text: 'Parlez dans votre microphone et le texte apparaîtra automatiquement. Idéal si vous avez du mal à taper au clavier.'
        },
        {
            icon: 'fa-icons',
            title: '🗂️ Pictogrammes',
            text: 'Construisez des phrases en cliquant sur des images. L\'application les prononcera pour vous. Vous pouvez aussi ajouter vos propres images.'
        },
        {
            icon: 'fa-wheelchair',
            title: '♿ Paramètres d\'Accessibilité',
            text: 'Le bouton en haut à droite ouvre un panneau avec plein d\'options : taille du texte, mode sombre, contraste élevé, grand curseur, guide de lecture et loupe.'
        },
        {
            icon: 'fa-keyboard',
            title: '⌨️ Raccourcis Clavier',
            text: 'Ctrl + Espace pour lire le texte, Alt + M pour activer le micro. Pratique si vous ne pouvez pas utiliser la souris.'
        },
        {
            icon: 'fa-heart',
            title: 'C\'est parti !',
            text: 'AccèsLibre est prêt. N\'hésitez pas à explorer toutes les fonctionnalités. Ce projet a été réalisé dans le cadre du Projet Ingénieur Citoyen.'
        }
    ];

    const tutorialOverlay = document.getElementById('tutorialOverlay');
    const tutorialTitle = document.getElementById('tutorialTitle');
    const tutorialText = document.getElementById('tutorialText');
    const tutorialIcon = document.getElementById('tutorialIcon');
    const tutorialProgressBar = document.getElementById('tutorialProgressBar');
    const tutorialDots = document.getElementById('tutorialDots');
    const btnTutorialNext = document.getElementById('btnTutorialNext');
    const btnTutorialSkip = document.getElementById('btnTutorialSkip');
    const btnTutorial = document.getElementById('btnTutorial');

    let tutorialStep = 0;

    // Créer les dots
    tutorialSteps.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.className = 'tutorial-dot' + (i === 0 ? ' active' : '');
        tutorialDots.appendChild(dot);
    });

    const updateTutorial = () => {
        const step = tutorialSteps[tutorialStep];
        tutorialIcon.innerHTML = `<i class="fa-solid ${step.icon}"></i>`;
        tutorialTitle.textContent = step.title;
        tutorialText.textContent = step.text;
        tutorialProgressBar.style.width = `${((tutorialStep + 1) / tutorialSteps.length) * 100}%`;

        // Dots
        tutorialDots.querySelectorAll('.tutorial-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === tutorialStep);
        });

        // Dernier step => bouton "Commencer"
        if (tutorialStep === tutorialSteps.length - 1) {
            btnTutorialNext.innerHTML = 'Commencer <i class="fa-solid fa-check"></i>';
        } else {
            btnTutorialNext.innerHTML = 'Suivant <i class="fa-solid fa-arrow-right"></i>';
        }
    };

    btnTutorialNext.addEventListener('click', () => {
        if (tutorialStep < tutorialSteps.length - 1) {
            tutorialStep++;
            updateTutorial();
        } else {
            closeTutorial();
        }
    });

    btnTutorialSkip.addEventListener('click', closeTutorial);

    function closeTutorial() {
        tutorialOverlay.classList.add('hidden');
        localStorage.setItem('tutorialSeen', 'true');
        showToast('Bonne utilisation ! 🎉', 'success');
    }

    // Afficher le tutoriel au premier lancement
    if (!localStorage.getItem('tutorialSeen')) {
        tutorialOverlay.classList.remove('hidden');
        updateTutorial();
    }

    // Bouton pour relancer le tutoriel depuis le widget
    btnTutorial.addEventListener('click', () => {
        tutorialStep = 0;
        updateTutorial();
        tutorialOverlay.classList.remove('hidden');
        widgetPanel.classList.remove('open');
    });

});
