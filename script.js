// script.js
document.addEventListener('DOMContentLoaded', function() {
    // Elemen DOM
    const queueNumberInput = document.getElementById('queueNumber');
    const operatorSelect = document.getElementById('operator');
    const callBtn = document.getElementById('callBtn');
    const resetBtn = document.getElementById('resetBtn');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const currentNumber = document.getElementById('currentNumber');
    const currentOperator = document.getElementById('currentOperator');
    const currentTime = document.getElementById('currentTime');
    const historyList = document.getElementById('historyList');
    const operatorsGrid = document.getElementById('operatorsGrid');
    const nextQueue = document.getElementById('nextQueue');
    const datetimeElement = document.getElementById('datetime');
    const callSound = document.getElementById('callSound');
    
    // Data operator
    const operators = [
        { id: 1, name: "Pendaftaran", status: "available", currentQueue: null },
        { id: 2, name: "Verifikasi Berkas", status: "available", currentQueue: null },
        { id: 3, name: "Wawancara", status: "available", currentQueue: null },
        { id: 4, name: "Tes Akademik", status: "available", currentQueue: null },
        { id: 5, name: "Tes Psikologi", status: "available", currentQueue: null },
        { id: 6, name: "Pembayaran", status: "available", currentQueue: null },
        { id: 7, name: "Pengambilan Kartu", status: "available", currentQueue: null },
        { id: 8, name: "Informasi", status: "available", currentQueue: null }
    ];
    
    // Data antrian selanjutnya (simulasi)
    const nextQueues = [
        "Antrian 1 - Operator 2",
        "Antrian 2 - Operator 5",
        "Antrian 3 - Operator 1",
        "Antrian 4 - Operator 3",
        "Antrian 5 - Operator 6"
    ];
    
    // Riwayat pemanggilan
    let callHistory = [];
    
    // Variabel untuk mengontrol suara
    let isSpeechSupported = false;
    let indonesianVoice = null;
    
    // Inisialisasi Web Speech API
    function initializeSpeechAPI() {
        if ('speechSynthesis' in window) {
            isSpeechSupported = true;
            console.log('Web Speech API didukung');
            
            // Tunggu hingga voices tersedia
            speechSynthesis.onvoiceschanged = function() {
                const voices = speechSynthesis.getVoices();
                
                // Cari suara wanita Bahasa Indonesia
                indonesianVoice = voices.find(voice => {
                    return (
                        voice.lang === 'id-ID' || 
                        voice.lang === 'id' ||
                        voice.name.toLowerCase().includes('indonesia') ||
                        voice.name.toLowerCase().includes('indonesian')
                    );
                });
                
                // Jika tidak menemukan suara Indonesia, cari suara wanita dengan bahasa yang mirip
                if (!indonesianVoice) {
                    indonesianVoice = voices.find(voice => 
                        voice.lang.includes('id') || 
                        voice.lang.includes('ID') || 
                        voice.name.toLowerCase().includes('female') ||
                        voice.gender === 'female'
                    );
                }
                
                if (indonesianVoice) {
                    console.log('Suara yang digunakan:', indonesianVoice.name, indonesianVoice.lang);
                } else {
                    console.log('Suara Indonesia tidak ditemukan, akan menggunakan suara default');
                }
            };
            
            // Panggil sekali untuk memuat voices
            const voices = speechSynthesis.getVoices();
            if (voices.length > 0) {
                speechSynthesis.onvoiceschanged();
            }
        } else {
            console.log('Web Speech API tidak didukung di browser ini');
            alert('Fitur suara tidak didukung di browser Anda. Silakan gunakan browser Chrome atau Edge terbaru.');
        }
    }
    
    // Fungsi untuk mengupdate waktu
    function updateDateTime() {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        };
        datetimeElement.textContent = now.toLocaleDateString('id-ID', options);
    }
    
    // Fungsi untuk menginisialisasi tampilan operator
    function initializeOperators() {
        operatorsGrid.innerHTML = '';
        
        operators.forEach(operator => {
            const operatorCard = document.createElement('div');
            operatorCard.className = `operator-card ${operator.status}`;
            operatorCard.id = `operator-${operator.id}`;
            
            operatorCard.innerHTML = `
                <div class="operator-id">Operator ${operator.id}</div>
                <div class="operator-name">${operator.name}</div>
                <div class="operator-status-text">
                    <span class="operator-status-indicator ${operator.status}"></span>
                    ${operator.status === 'available' ? 'Tersedia' : 'Sedang Melayani'}
                </div>
                ${operator.currentQueue ? `<div class="operator-queue">Antrian: ${operator.currentQueue}</div>` : ''}
            `;
            
            operatorsGrid.appendChild(operatorCard);
        });
    }
    
    // Fungsi untuk mengupdate tampilan operator
    function updateOperatorDisplay() {
        operators.forEach(operator => {
            const operatorCard = document.getElementById(`operator-${operator.id}`);
            if (operatorCard) {
                operatorCard.className = `operator-card ${operator.status}`;
                
                const statusIndicator = operatorCard.querySelector('.operator-status-indicator');
                const statusText = operatorCard.querySelector('.operator-status-text');
                const queueElement = operatorCard.querySelector('.operator-queue');
                
                if (statusIndicator) {
                    statusIndicator.className = `operator-status-indicator ${operator.status}`;
                }
                
                if (statusText) {
                    statusText.innerHTML = `
                        <span class="operator-status-indicator ${operator.status}"></span>
                        ${operator.status === 'available' ? 'Tersedia' : 'Sedang Melayani'}
                    `;
                }
                
                if (operator.currentQueue) {
                    if (!queueElement) {
                        const queueDiv = document.createElement('div');
                        queueDiv.className = 'operator-queue';
                        queueDiv.textContent = `Antrian: ${operator.currentQueue}`;
                        operatorCard.appendChild(queueDiv);
                    } else {
                        queueElement.textContent = `Antrian: ${operator.currentQueue}`;
                    }
                } else if (queueElement) {
                    queueElement.remove();
                }
            }
        });
    }
    
    // Fungsi untuk mengupdate antrian selanjutnya
    function updateNextQueue() {
        nextQueue.innerHTML = '';
        
        nextQueues.forEach((queue, index) => {
            const queueItem = document.createElement('div');
            queueItem.className = 'next-item';
            queueItem.textContent = queue;
            nextQueue.appendChild(queueItem);
        });
    }
    
    // Fungsi untuk menambahkan riwayat pemanggilan
    function addToHistory(queueNum, operatorName, time) {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div>
                <strong>Antrian ${queueNum}</strong> - ${operatorName}
            </div>
            <div class="time">${time}</div>
        `;
        
        // Tambahkan di atas
        historyList.insertBefore(historyItem, historyList.firstChild);
        
        // Batasi riwayat menjadi 5 item
        if (historyList.children.length > 5) {
            historyList.removeChild(historyList.lastChild);
        }
        
        // Simpan dalam array
        callHistory.unshift({ queueNum, operatorName, time });
        if (callHistory.length > 10) callHistory.pop();
    }
    
    // Fungsi untuk mengucapkan nomor antrian dengan benar dalam Bahasa Indonesia
    function pronounceNumber(num) {
        const numbers = {
            '0': 'nol',
            '1': 'satu',
            '2': 'dua',
            '3': 'tiga',
            '4': 'empat',
            '5': 'lima',
            '6': 'enam',
            '7': 'tujuh',
            '8': 'delapan',
            '9': 'sembilan',
            '10': 'sepuluh'
        };
        
        // Untuk angka 1-10, ucapkan dalam kata
        if (num >= 0 && num <= 10) {
            return numbers[num.toString()];
        }
        
        // Untuk angka di atas 10, ucapkan per digit
        const digits = num.toString().split('');
        return digits.map(digit => numbers[digit] || digit).join(' ');
    }
    
    // Fungsi untuk memanggil antrian
    function callQueue() {
        const queueNum = queueNumberInput.value;
        const operatorId = parseInt(operatorSelect.value);
        const operator = operators.find(op => op.id === operatorId);
        
        if (!queueNum || queueNum < 1) {
            alert('Nomor antrian tidak valid!');
            return;
        }
        
        // Update tampilan panggilan saat ini
        currentNumber.textContent = queueNum;
        currentOperator.textContent = `Operator ${operatorId} - ${operator.name}`;
        
        const now = new Date();
        const timeString = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        currentTime.textContent = `Dipanggil: ${timeString}`;
        
        // Update status operator
        operator.status = 'busy';
        operator.currentQueue = queueNum;
        
        // Tambahkan ke riwayat
        addToHistory(queueNum, `Operator ${operatorId} - ${operator.name}`, timeString);
        
        // Update tampilan operator
        updateOperatorDisplay();
        
        // Mainkan suara panggilan dengan Bahasa Indonesia
        playIndonesianCall(queueNum, operatorId, operator.name);
        
        // Update antrian selanjutnya (simulasi)
        nextQueues.shift();
        nextQueues.push(`Antrian ${parseInt(queueNum) + 5} - Operator ${Math.floor(Math.random() * 8) + 1}`);
        updateNextQueue();
        
        // Auto reset status operator setelah 2 menit
        setTimeout(() => {
            operator.status = 'available';
            operator.currentQueue = null;
            updateOperatorDisplay();
        }, 120000); // 2 menit
    }
    
    // Fungsi untuk memainkan suara panggilan dalam Bahasa Indonesia
    function playIndonesianCall(queueNum, operatorId, operatorName) {
        // Mainkan suara notifikasi
        if (callSound) {
            callSound.currentTime = 0;
            callSound.play().catch(e => console.log('Error playing sound:', e));
        }
        
        // Gunakan Web Speech API untuk membaca nomor antrian dalam Bahasa Indonesia
        if (isSpeechSupported) {
            // Hentikan pembacaan sebelumnya jika ada
            speechSynthesis.cancel();
            
            // Format teks dalam Bahasa Indonesia
            const numberText = pronounceNumber(parseInt(queueNum));
            const text = `Nomor antrian ${numberText}. Silakan menuju Operator ${operatorId}, ${operatorName}. Terima kasih.`;
            
            // Buat objek SpeechSynthesisUtterance
            const utterance = new SpeechSynthesisUtterance(text);
            
            // Atur bahasa ke Indonesia
            utterance.lang = 'id-ID';
            
            // Atur pengucapan yang jelas dan natural
            utterance.rate = 0.9; // Sedikit lebih lambat untuk kejelasan
            utterance.pitch = 1.0; // Pitch normal
            utterance.volume = 1.0; // Volume maksimal
            
            // Gunakan suara Indonesia jika tersedia
            if (indonesianVoice) {
                utterance.voice = indonesianVoice;
                console.log('Menggunakan suara:', indonesianVoice.name);
            }
            
            // Event handler untuk debugging
            utterance.onstart = function() {
                console.log('Memulai pembacaan suara...');
            };
            
            utterance.onend = function() {
                console.log('Pembacaan suara selesai');
            };
            
            utterance.onerror = function(event) {
                console.error('Error dalam pembacaan suara:', event);
            };
            
            // Tunggu sebentar sebelum memulai pembacaan (agar notifikasi selesai)
            setTimeout(() => {
                try {
                    speechSynthesis.speak(utterance);
                } catch (error) {
                    console.error('Error saat mencoba membaca teks:', error);
                    // Fallback: tampilkan teks yang seharusnya diucapkan
                    alert(`Panggilan: Nomor antrian ${queueNum}, silakan menuju Operator ${operatorId}`);
                }
            }, 500);
            
        } else {
            // Fallback jika Web Speech API tidak didukung
            console.log('Web Speech API tidak tersedia');
            alert(`Panggilan: Nomor antrian ${queueNum}, silakan menuju Operator ${operatorId} - ${operatorName}`);
        }
    }
    
    // Fungsi untuk mereset antrian
    function resetQueue() {
        if (confirm('Apakah Anda yakin ingin mereset semua antrian?')) {
            // Hentikan semua suara yang sedang diputar
            speechSynthesis.cancel();
            
            // Reset input
            queueNumberInput.value = 1;
            
            // Reset tampilan panggilan saat ini
            currentNumber.textContent = '-';
            currentOperator.textContent = '-';
            currentTime.textContent = '-';
            
            // Reset semua operator
            operators.forEach(operator => {
                operator.status = 'available';
                operator.currentQueue = null;
            });
            
            // Reset riwayat
            historyList.innerHTML = '';
            callHistory = [];
            
            // Update tampilan
            updateOperatorDisplay();
            
            // Reset antrian selanjutnya
            nextQueues.length = 0;
            for (let i = 1; i <= 5; i++) {
                nextQueues.push(`Antrian ${i} - Operator ${Math.floor(Math.random() * 8) + 1}`);
            }
            updateNextQueue();
            
            alert('Semua antrian telah direset!');
        }
    }
    
    // Event Listeners
    callBtn.addEventListener('click', callQueue);
    resetBtn.addEventListener('click', resetQueue);
    
    prevBtn.addEventListener('click', () => {
        const currentValue = parseInt(queueNumberInput.value);
        if (currentValue > 1) {
            queueNumberInput.value = currentValue - 1;
        }
    });
    
    nextBtn.addEventListener('click', () => {
        const currentValue = parseInt(queueNumberInput.value);
        queueNumberInput.value = currentValue + 1;
    });
    
    // Tambahkan event listener untuk keyboard shortcut
    document.addEventListener('keydown', function(event) {
        // Shortcut: Spasi untuk memanggil antrian
        if (event.code === 'Space' && !event.target.matches('input, select, textarea')) {
            event.preventDefault();
            callQueue();
        }
        
        // Shortcut: R untuk reset
        if (event.code === 'KeyR' && event.ctrlKey) {
            event.preventDefault();
            resetQueue();
        }
    });
    
    // Inisialisasi
    initializeSpeechAPI();
    updateDateTime();
    initializeOperators();
    updateNextQueue();
    
    // Tambahkan pesan informasi tentang penggunaan suara
    if (isSpeechSupported) {
        console.log('Sistem suara Bahasa Indonesia siap digunakan');
    }
    
    // Update waktu setiap detik
    setInterval(updateDateTime, 1000);
    
    // Simulasi panggilan otomatis setiap 3 menit (untuk demo)
    setInterval(() => {
        // Hanya jalankan jika tidak ada panggilan aktif
        if (currentNumber.textContent === '-') {
            const randomOperator = Math.floor(Math.random() * 8) + 1;
            const randomQueue = Math.floor(Math.random() * 20) + 1;
            
            operatorSelect.value = randomOperator;
            queueNumberInput.value = randomQueue;
            
            callQueue();
        }
    }, 180000); // 3 menit
});