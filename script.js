// 다크모드 및 일기 관리 기능 구현
document.addEventListener('DOMContentLoaded', function() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    const body = document.body;
    const toggleIcon = document.querySelector('.toggle-icon');
    const diaryForm = document.getElementById('diaryForm');
    const diaryList = document.getElementById('diaryList');
    const fontSizeDecrease = document.getElementById('fontSizeDecrease');
    const fontSizeIncrease = document.getElementById('fontSizeIncrease');
    const fontSizeDisplay = document.getElementById('fontSizeDisplay');
    
    // 로컬 스토리지에서 다크모드 상태 확인
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    
    // 페이지 로드 시 저장된 다크모드 상태 적용
    if (isDarkMode) {
        body.classList.add('dark-mode');
        toggleIcon.textContent = '☀️';
        toggleIcon.title = '라이트모드로 전환';
    }
    
    // 폰트 크기 관리
    const fontSizeLevels = ['font-size-small', 'font-size-large', 'font-size-xl', 'font-size-xxl'];
    let currentFontSizeIndex = 1; // 기본값 (100%)
    
    // 로컬 스토리지에서 폰트 크기 상태 확인
    const savedFontSizeIndex = localStorage.getItem('fontSizeIndex');
    if (savedFontSizeIndex !== null) {
        currentFontSizeIndex = parseInt(savedFontSizeIndex);
        applyFontSize(currentFontSizeIndex);
    }
    
    // 폰트 크기 적용 함수
    function applyFontSize(index) {
        // 기존 폰트 크기 클래스 제거
        fontSizeLevels.forEach(level => body.classList.remove(level));
        
        // 새 폰트 크기 클래스 적용
        if (index > 0) {
            body.classList.add(fontSizeLevels[index - 1]);
        }
        
        // 폰트 크기 표시 업데이트
        const percentages = ['80%', '100%', '112%', '125%', '137%'];
        fontSizeDisplay.textContent = percentages[index];
        
        // 로컬 스토리지에 저장
        localStorage.setItem('fontSizeIndex', index);
        
        // 버튼 상태 업데이트
        fontSizeDecrease.disabled = index === 0;
        fontSizeIncrease.disabled = index === fontSizeLevels.length;
    }
    
    // 폰트 크기 줄이기
    fontSizeDecrease.addEventListener('click', function() {
        if (currentFontSizeIndex > 0) {
            currentFontSizeIndex--;
            applyFontSize(currentFontSizeIndex);
        }
    });
    
    // 폰트 크기 키우기
    fontSizeIncrease.addEventListener('click', function() {
        if (currentFontSizeIndex < fontSizeLevels.length) {
            currentFontSizeIndex++;
            applyFontSize(currentFontSizeIndex);
        }
    });
    
    // 다크모드 토글 버튼 클릭 이벤트
    darkModeToggle.addEventListener('click', function() {
        // 다크모드 클래스 토글
        body.classList.toggle('dark-mode');
        
        // 현재 다크모드 상태 확인
        const isCurrentlyDark = body.classList.contains('dark-mode');
        
        // 아이콘과 툴팁 변경
        if (isCurrentlyDark) {
            toggleIcon.textContent = '☀️';
            toggleIcon.title = '라이트모드로 전환';
        } else {
            toggleIcon.textContent = '🌙';
            toggleIcon.title = '다크모드로 전환';
        }
        
        // 로컬 스토리지에 상태 저장
        localStorage.setItem('darkMode', isCurrentlyDark);
        
        // 부드러운 전환 효과를 위한 애니메이션
        body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
        
        // 전환 효과 제거 (성능 최적화)
        setTimeout(() => {
            body.style.transition = '';
        }, 300);
    });
    
    // 시스템 다크모드 감지 (선택사항)
    if (window.matchMedia) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        // 시스템 설정이 변경될 때 감지
        mediaQuery.addEventListener('change', function(e) {
            // 사용자가 수동으로 설정한 경우가 아니라면 시스템 설정 따름
            if (localStorage.getItem('darkMode') === null) {
                if (e.matches) {
                    body.classList.add('dark-mode');
                    toggleIcon.textContent = '☀️';
                    toggleIcon.title = '라이트모드로 전환';
                } else {
                    body.classList.remove('dark-mode');
                    toggleIcon.textContent = '🌙';
                    toggleIcon.title = '다크모드로 전환';
                }
            }
        });
    }
    
    // 일기 저장 기능
    diaryForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const title = document.getElementById('title').value;
        const date = document.getElementById('date').value;
        const content = document.getElementById('content').value;
        const mood = document.getElementById('mood').value;
        
        // 일기 객체 생성
        const diary = {
            id: Date.now(), // 고유 ID 생성
            title: title,
            date: date,
            content: content,
            mood: mood,
            createdAt: new Date().toISOString()
        };
        
        // localStorage에서 기존 일기 목록 가져오기
        const diaries = JSON.parse(localStorage.getItem('diaries') || '[]');
        
        // 새 일기 추가
        diaries.push(diary);
        
        // localStorage에 저장
        localStorage.setItem('diaries', JSON.stringify(diaries));
        
        // 폼 초기화
        diaryForm.reset();
        
        // 일기 목록 새로고침
        displayDiaries();
        
        // 성공 메시지 표시
        showMessage('일기가 성공적으로 저장되었습니다!', 'success');
    });
    
    // 일기 목록 표시 함수
    function displayDiaries() {
        const diaries = JSON.parse(localStorage.getItem('diaries') || '[]');
        
        if (diaries.length === 0) {
            diaryList.innerHTML = '<p class="no-diaries">아직 저장된 일기가 없습니다.</p>';
            return;
        }
        
        // 날짜순으로 정렬 (최신순)
        diaries.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        diaryList.innerHTML = diaries.map(diary => `
            <div class="diary-item" data-id="${diary.id}">
                <div class="diary-item-header">
                    <h3 class="diary-item-title">${diary.title}</h3>
                    <div class="diary-item-info">
                        <span class="diary-item-date">${formatDate(diary.date)}</span>
                        <span class="diary-item-mood">${getMoodEmoji(diary.mood)}</span>
                    </div>
                </div>
                <div class="diary-item-content">${diary.content}</div>
                <div class="diary-item-actions">
                    <button class="btn-small btn-edit" onclick="editDiary(${diary.id})">수정</button>
                    <button class="btn-small btn-delete" onclick="deleteDiary(${diary.id})">삭제</button>
                </div>
            </div>
        `).join('');
    }
    
    // 날짜 포맷팅 함수
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    // 기분 이모지 변환 함수
    function getMoodEmoji(mood) {
        const moodMap = {
            'happy': '😊',
            'good': '😌',
            'normal': '😐',
            'bad': '😔',
            'terrible': '😢'
        };
        return moodMap[mood] || '😐';
    }
    
    // 일기 수정 함수
    window.editDiary = function(id) {
        const diaries = JSON.parse(localStorage.getItem('diaries') || '[]');
        const diary = diaries.find(d => d.id === id);
        
        if (diary) {
            document.getElementById('title').value = diary.title;
            document.getElementById('date').value = diary.date;
            document.getElementById('content').value = diary.content;
            document.getElementById('mood').value = diary.mood;
            
            // 수정 모드로 변경
            const submitBtn = document.querySelector('.btn-primary');
            submitBtn.textContent = '수정하기';
            submitBtn.dataset.editId = id;
            
            // 폼을 보이도록 스크롤
            document.querySelector('.diary-form').scrollIntoView({ behavior: 'smooth' });
        }
    };
    
    // 일기 삭제 함수
    window.deleteDiary = function(id) {
        if (confirm('정말로 이 일기를 삭제하시겠습니까?')) {
            const diaries = JSON.parse(localStorage.getItem('diaries') || '[]');
            const filteredDiaries = diaries.filter(d => d.id !== id);
            
            localStorage.setItem('diaries', JSON.stringify(filteredDiaries));
            displayDiaries();
            
            showMessage('일기가 삭제되었습니다.', 'info');
        }
    };
    
    // 메시지 표시 함수
    function showMessage(message, type = 'info') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.textContent = message;
        
        document.body.appendChild(messageDiv);
        
        // 3초 후 자동 제거
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
    
    // 페이지 로드 시 일기 목록 표시
    displayDiaries();
    
    // 폼 수정 모드 처리
    diaryForm.addEventListener('submit', function(e) {
        const editId = document.querySelector('.btn-primary').dataset.editId;
        
        if (editId) {
            e.preventDefault();
            
            const diaries = JSON.parse(localStorage.getItem('diaries') || '[]');
            const diaryIndex = diaries.findIndex(d => d.id === parseInt(editId));
            
            if (diaryIndex !== -1) {
                diaries[diaryIndex] = {
                    id: parseInt(editId),
                    title: document.getElementById('title').value,
                    date: document.getElementById('date').value,
                    content: document.getElementById('content').value,
                    mood: document.getElementById('mood').value,
                    createdAt: diaries[diaryIndex].createdAt
                };
                
                localStorage.setItem('diaries', JSON.stringify(diaries));
                displayDiaries();
                
                // 폼 초기화 및 수정 모드 해제
                diaryForm.reset();
                document.querySelector('.btn-primary').textContent = '저장하기';
                delete document.querySelector('.btn-primary').dataset.editId;
                
                showMessage('일기가 수정되었습니다!', 'success');
            }
        }
    });
});
