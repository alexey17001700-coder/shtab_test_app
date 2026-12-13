/* ==========================================================
   NEO-TASKS · неоновый трекер задач + таймер Помодоро
   Только стандартные API браузера: DOM, setInterval, alert,
   localStorage. Никаких внешних библиотек.
   ========================================================== */

(function () {
    "use strict";

    /* ---------- ЭЛЕМЕНТЫ ---------- */
    var taskInput  = document.getElementById("taskInput");
    var addBtn     = document.getElementById("addBtn");
    var taskList   = document.getElementById("taskList");
    var emptyMsg   = document.getElementById("emptyMsg");
    var statTotal  = document.getElementById("statTotal");
    var statDone   = document.getElementById("statDone");

    var timerEl    = document.getElementById("timer");
    var startBtn   = document.getElementById("startBtn");
    var resetBtn   = document.getElementById("resetBtn");
    var modeLabel  = document.getElementById("modeLabel");

    /* ---------- ДАННЫЕ ---------- */
    // POMODORO_SECONDS = 25 минут * 60 секунд = 1500
    var POMODORO_SECONDS = 25 * 60;

    var tasks = [];
    var nextId = 1;

    var remaining = POMODORO_SECONDS;
    var intervalId = null;
    var running = false;

    /* ---------- ХРАНИЛИЩЕ ---------- */
    var STORAGE_KEY = "neo_tasks_v1";

    function saveTasks() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        } catch (e) {
            /* приватный режим — просто работаем без сохранения */
        }
    }

    function loadTasks() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            var parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return;

            for (var i = 0; i < parsed.length; i++) {
                var item = parsed[i];
                if (item && typeof item.text === "string") {
                    tasks.push({
                        id: nextId++,
                        text: item.text,
                        done: item.done === true
                    });
                }
            }
        } catch (e) {
            tasks = [];
        }
    }

    /* ---------- РЕНДЕР СПИСКА ---------- */
    function renderTasks() {
        taskList.innerHTML = "";

        for (var i = 0; i < tasks.length; i++) {
            var task = tasks[i];
            taskList.appendChild(buildTaskRow(task));
        }

        var doneCount = 0;
        for (var j = 0; j < tasks.length; j++) {
            if (tasks[j].done) doneCount++;
        }

        statTotal.textContent = String(tasks.length);
        statDone.textContent = String(doneCount);
        emptyMsg.style.display = tasks.length === 0 ? "block" : "none";
    }

    function buildTaskRow(task) {
        var li = document.createElement("li");
        li.className = "task-item" + (task.done ? " done" : "");

        var check = document.createElement("input");
        check.type = "checkbox";
        check.className = "task-check";
        check.checked = task.done;
        check.addEventListener("change", function () {
            task.done = check.checked;
            li.className = "task-item" + (task.done ? " done" : "");
            saveTasks();
            renderStatsOnly();
        });

        var span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.text;

        var del = document.createElement("button");
        del.className = "del-btn";
        del.type = "button";
        del.textContent = "\uD83D\uDDD1\uFE0F";
        del.title = "Удалить задачу";
        del.addEventListener("click", function () {
            removeTask(task.id);
        });

        li.appendChild(check);
        li.appendChild(span);
        li.appendChild(del);
        return li;
    }

    function renderStatsOnly() {
        var doneCount = 0;
        for (var i = 0; i < tasks.length; i++) {
            if (tasks[i].done) doneCount++;
        }
        statTotal.textContent = String(tasks.length);
        statDone.textContent = String(doneCount);
    }

    /* ---------- ДЕЙСТВИЯ С ЗАДАЧАМИ ---------- */
    function addTask() {
        var text = taskInput.value.trim();
        if (text === "") {
            taskInput.focus();
            return;
        }

        tasks.push({ id: nextId++, text: text, done: false });
        taskInput.value = "";
        taskInput.focus();
        saveTasks();
        renderTasks();
    }

    function removeTask(id) {
        var kept = [];
        for (var i = 0; i < tasks.length; i++) {
            if (tasks[i].id !== id) kept.push(tasks[i]);
        }
        tasks = kept;
        saveTasks();
        renderTasks();
    }

    /* ---------- ТАЙМЕР ---------- */
    function formatTime(totalSeconds) {
        var minutes = Math.floor(totalSeconds / 60);
        var seconds = totalSeconds % 60;
        var mm = minutes < 10 ? "0" + String(minutes) : String(minutes);
        var ss = seconds < 10 ? "0" + String(seconds) : String(seconds);
        return mm + ":" + ss;
    }

    function paintTimer() {
        timerEl.textContent = formatTime(remaining);
        if (remaining === 0) {
            timerEl.className = "timer done";
        } else {
            timerEl.className = "timer";
        }
    }

    function tick() {
        remaining = remaining - 1;
        if (remaining <= 0) {
            remaining = 0;
            paintTimer();
            stopTimer();
            modeLabel.textContent = "СЕССИЯ ЗАВЕРШЕНА";
            alert("Время вышло!");
            return;
        }
        paintTimer();
    }

    function startTimer() {
        if (running) {
            stopTimer();
            return;
        }
        if (remaining <= 0) {
            remaining = POMODORO_SECONDS;
            paintTimer();
        }
        running = true;
        modeLabel.textContent = "ИДЁТ ФОКУС";
        startBtn.textContent = "\u23F8 ПАУЗА";
        intervalId = setInterval(tick, 1000);
    }

    function stopTimer() {
        running = false;
        startBtn.textContent = "\u25B6 СТАРТ";
        if (intervalId !== null) {
            clearInterval(intervalId);
            intervalId = null;
        }
    }

    function resetTimer() {
        stopTimer();
        remaining = POMODORO_SECONDS;
        modeLabel.textContent = "ФОКУС 25 МИН";
        paintTimer();
    }

    /* ---------- СОБЫТИЯ ---------- */
    addBtn.addEventListener("click", addTask);

    taskInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            addTask();
        }
    });

    startBtn.addEventListener("click", startTimer);
    resetBtn.addEventListener("click", resetTimer);

    /* ---------- СТАРТ ---------- */
    loadTasks();
    renderTasks();
    paintTimer();
})();