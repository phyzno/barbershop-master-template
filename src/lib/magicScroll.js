// src/lib/magicScroll.js

export const magicScrollTo = (targetId) => {
  let targetPosition = 0; 

  if (targetId !== 'top') {
    const target = document.getElementById(targetId);
    if (!target) return;
    targetPosition = target.getBoundingClientRect().top + window.scrollY;
  }

  const startPosition = window.scrollY;
  const distance = targetPosition - startPosition;
  const duration = 1500; // আপনার সেট করা ১.৫ সেকেন্ড
  let startTime = null;

  // টেলিপোর্ট ফিল পাওয়ার জন্য Expo কার্ভই বেস্ট
  const easeInOutExpo = (t) => {
    if (t === 0) return 0;
    if (t === 1) return 1;
    if ((t /= 0.5) < 1) return 0.5 * Math.pow(2, 10 * (t - 1));
    return 0.5 * (-Math.pow(2, -10 * --t) + 2);
  };

  const animation = (currentTime) => {
    if (startTime === null) startTime = currentTime;
    const timeElapsed = currentTime - startTime;
    const progress = Math.min(timeElapsed / duration, 1);

    const easeProgress = easeInOutExpo(progress);
    window.scrollTo(0, startPosition + distance * easeProgress);

    if (timeElapsed < duration) {
      requestAnimationFrame(animation);
    }
  };

  requestAnimationFrame(animation);
};