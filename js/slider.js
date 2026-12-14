/* Slider interaktiv: butona, pika dhe lëvizje automatike */
const slider = document.querySelector(".slider");
if (slider) {
  const track = slider.querySelector(".slides");
  const total = track.children.length;
  const dotsBox = slider.querySelector(".dots");
  let current = 0;
  let timer;

  for (let i = 0; i < total; i++) {
    const dot = document.createElement("button");
    dot.className = "dot";
    dot.type = "button";
    dot.setAttribute("aria-label", "Slide " + (i + 1));
    dot.addEventListener("click", () => { goTo(i); restart(); });
    dotsBox.append(dot);
  }

  function goTo(index) {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dotsBox.querySelectorAll(".dot").forEach((d, i) => d.classList.toggle("active", i === current));
  }
  function restart() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 5000);
  }

  slider.querySelector(".prev").addEventListener("click", () => { goTo(current - 1); restart(); });
  slider.querySelector(".next").addEventListener("click", () => { goTo(current + 1); restart(); });

  goTo(0);
  restart();
}
