/* myvinylcollection teaching workspace — shared quiz widget */
/* Markup contract:
   <div class="quiz" data-quiz>
     <div class="quiz-item" data-quiz-item>
       <p class="q"><span class="qnum">1.</span>Question</p>
       <div class="option" data-correct="true"><span class="key">a</span>Answer text</div>
       <div class="option" data-correct="false"><span class="key">b</span>Answer text</div>
       <p class="feedback"><span class="fb-true">Correct. </span>explanation…</p>
     </div>
   </div>
   Each .quiz-item should be self-contained; multiple quizzes per page are fine.
   Zero config: just include the script and author the markup.
*/
(() => {
  var keys = ["a", "b", "c", "d", "e"];

  function scoreEl(quiz) {
    var el = document.createElement("p");
    el.className = "quiz-score";
    quiz.appendChild(el);
    return el;
  }

  function updateScore(quiz, score, total) {
    var el = quiz.querySelector(".quiz-score");
    if (!el) el = scoreEl(quiz);
    el.textContent = score + " / " + total;
    el.classList.add("visible");
  }

  function lock(item) {
    item.dataset.answered = "true";
    item.querySelectorAll(".option").forEach((opt) => {
      opt.classList.add("disabled");
    });
  }

  function reveal(item) {
    var fb = item.querySelector(".feedback");
    if (fb) fb.classList.add("visible");
    var q = item.querySelector(".q");
    if (q) q.classList.remove("q"); /* no-op; keeps markup valid */
  }

  document.querySelectorAll("[data-quiz-item]").forEach((item) => {
    item.querySelectorAll(".option").forEach((opt, i) => {
      var key = opt.querySelector(".key");
      if (!key) {
        key = document.createElement("span");
        key.className = "key";
        opt.prepend(key);
      }
      key.textContent = keys[i] != null ? keys[i] + "." : i + 1 + ".";
      opt.addEventListener("click", () => {
        if (item.dataset.answered) return;
        lock(item);
        var isCorrect = opt.dataset.correct === "true";
        opt.classList.add(isCorrect ? "correct" : "wrong");
        if (!isCorrect) {
          var right = item.querySelector(".option[data-correct='true']");
          if (right) right.classList.add("correct");
        }
        reveal(item);
        var quiz = item.closest("[data-quiz]");
        if (quiz) {
          var items = quiz.querySelectorAll("[data-quiz-item]");
          var answered = quiz.querySelectorAll("[data-quiz-item][data-answered]");
          var correct = quiz.querySelectorAll(".option[data-correct='true'].correct");
          updateScore(quiz, correct.length, items.length);
        }
      });
    });
  });
})();
