document.addEventListener('DOMContentLoaded', function () {

    const WORD_LEN = 5;
    const MAX_TRIES = 6;
    let solution = "slice";  

    fetch('/wordle-answer/')
        .then(response => response.json())  
        .then(data => {
            console.log('Received data:', data);  
            if (data.solution) {
                solution = data.solution;  
            } else {
                console.error("未找到 'solution' 字段！");
            }
        })
        .catch(error => {
            console.error('获取答案失败:', error);
            solution = "slice";  
        });

    const letterButtons = Array.from(document.querySelectorAll('.jianpan .btn'))
        .filter(btn => !btn.id);

    const backspaceBtn = document.getElementById('backspace');
    const submitBtn = document.getElementById('submit');
    const helpBtn = document.getElementById('help');
    let currentAttempt = 1;
    let currentPosition = 0;

    function getInput(attempt, position) {
        const cls = `${attempt}KUANG${position + 1}`;
        const list = document.getElementsByClassName(cls);
        return list && list[0] ? list[0] : null;
    }

    function clearCellClasses(input) {
        input.classList.remove('input-correct', 'input-present', 'input-absent');
    }

    function setRowEnabled(attempt, enabled) {
        for (let i = 0; i < WORD_LEN; i++) {
            const input = getInput(attempt, i);
            if (input) {
                input.disabled = !enabled;
                if (enabled) input.removeAttribute('disabled');
            }
        }
    }

    function lockRow(attempt) {
        setRowEnabled(attempt, false);
    }

    function enableOnlyRow(attempt) {
        for (let a = 1; a <= MAX_TRIES; a++) {
            setRowEnabled(a, a === attempt);
        }
    }

    function focusCurrentInput() {
        const input = getInput(currentAttempt, Math.min(currentPosition, WORD_LEN - 1));
        if (input && !input.disabled) input.focus();
    }

    function normalizeLetter(ch) {
        return (ch || '').toString().slice(0, 1).toUpperCase();
    }

    function writeChar(ch) {
        const input = getInput(currentAttempt, currentPosition);
        if (!input || input.disabled) return;

        const letter = normalizeLetter(ch);
        if (!/^[A-Z]$/.test(letter)) return;

        input.value = letter;
        clearCellClasses(input);

        if (currentPosition < WORD_LEN - 1) {
            currentPosition++;
        }
        focusCurrentInput();
    }

    function doBackspace() {
        const pos = currentPosition;
        const cur = getInput(currentAttempt, pos);
        if (cur && cur.value) {
            cur.value = '';
            clearCellClasses(cur);
            focusCurrentInput();
            return;
        }
        if (pos > 0) {
            const prev = getInput(currentAttempt, pos - 1);
            if (prev) {
                prev.value = '';
                clearCellClasses(prev);
                currentPosition = pos - 1;
                focusCurrentInput();
            }
        }
    }

    function rowIsFilled(attempt) {
        for (let i = 0; i < WORD_LEN; i++) {
            const input = getInput(attempt, i);
            if (!input || !input.value) return false;
        }
        return true;
    }

    function submitAttempt() {
        if (!rowIsFilled(currentAttempt)) {
            alert('请把这一行填满再提交喵~');
            focusCurrentInput();
            return;
        }
        const guess = [];
        for (let i = 0; i < WORD_LEN; i++) {
            const input = getInput(currentAttempt, i);
            guess.push((input.value || '').toLowerCase());
        }

        // 检查答案
        const freq = {};
        for (const c of solution) {
            freq[c] = (freq[c] || 0) + 1;
        }

        const result = new Array(WORD_LEN).fill('absent');
        for (let i = 0; i < WORD_LEN; i++) {
            if (guess[i] === solution[i]) {
                result[i] = 'correct';
                freq[guess[i]]--;
            }
        }

        for (let i = 0; i < WORD_LEN; i++) {
            if (result[i] !== 'correct') {
                const ch = guess[i];
                if (freq[ch] > 0) {
                    result[i] = 'present';
                    freq[ch]--;
                } else {
                    result[i] = 'absent';
                }
            }
        }

        for (let i = 0; i < WORD_LEN; i++) {
            const input = getInput(currentAttempt, i);
            if (!input) continue;
            if (result[i] === 'correct') {
                input.classList.add('input-correct');
            } else if (result[i] === 'present') {
                input.classList.add('input-present');
            } else {
                input.classList.add('input-absent');
            }
        }

        lockRow(currentAttempt);

        if (guess.join('') === solution) {
            alert(`恭喜喵！你在第 ${currentAttempt} 次就猜对了`);
            return;
        }

        if (currentAttempt < MAX_TRIES) {
            currentAttempt++;
            currentPosition = 0;
            enableOnlyRow(currentAttempt);
            focusCurrentInput();
        } else {
            alert(`菜就多练~ 正确答案是：${solution.toUpperCase()}`);
        }
    }
    letterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const t = (btn.textContent || '').trim();
            if (/^[A-Z]$/.test(t)) {
                writeChar(t);
            }
        });
    });

    if (backspaceBtn) {
        backspaceBtn.addEventListener('click', () => doBackspace());
    }

    if (submitBtn) {
        submitBtn.addEventListener('click', () => submitAttempt());
    }

    if (helpBtn) {
        helpBtn.addEventListener('click', function () {
            alert(
                '这是一个类似 Wordle 的小游戏喵~\n\n' +
                '绿色就是字母正确且位置正确\n' +
                '黄色就是字母正确但位置错误\n' +
                '深灰就是字母不在答案中\n\n' +
                '填满一行后点提交喵'
            );
        });
    }

    enableOnlyRow(1);
    focusCurrentInput();
});
