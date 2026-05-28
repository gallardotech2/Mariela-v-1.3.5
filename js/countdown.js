class CountdownTimer {
    constructor(targetDate, elements) {
        this.targetDate = new Date(targetDate).getTime();
        this.elements = elements;
        this.interval = null;
    }

    start() {
        this.update();
        this.interval = setInterval(() => this.update(), 1000);
    }

    update() {
        const now = new Date().getTime();
        const distance = this.targetDate - now;

        if (distance < 0) {
            clearInterval(this.interval);
            this.onComplete();
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        if (this.elements.days) this.elements.days.textContent = String(days).padStart(2, '0');
        if (this.elements.hours) this.elements.hours.textContent = String(hours).padStart(2, '0');
        if (this.elements.minutes) this.elements.minutes.textContent = String(minutes).padStart(2, '0');
        if (this.elements.seconds) this.elements.seconds.textContent = String(seconds).padStart(2, '0');
    }

    onComplete() {
        if (this.elements.container) {
            this.elements.container.innerHTML = '<div class="unlocked-message">¡Desbloqueado! 🎉</div>';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const mainCountdown = new CountdownTimer(
        MArConfig.unlockDates.mainGift,
        {
            days: document.getElementById('days'),
            hours: document.getElementById('hours'),
            minutes: document.getElementById('minutes'),
            seconds: document.getElementById('seconds'),
            container: document.getElementById('mainCountdown')
        }
    );
    mainCountdown.start();

    const unlockDateEl = document.getElementById('unlockDate');
    if (unlockDateEl) {
        const date = new Date(MArConfig.unlockDates.mainGift);
        unlockDateEl.textContent = `Se desbloquea el ${date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}`;
    }

    document.querySelectorAll('.memory-countdown').forEach(el => {
        const unlockDate = el.dataset.unlock;
        if (unlockDate) {
            const miniCountdown = new CountdownTimer(unlockDate, {
                days: document.createElement('span'),
                hours: document.createElement('span'),
                minutes: document.createElement('span'),
                seconds: document.createElement('span')
            });
            const daysLeft = Math.ceil((new Date(unlockDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
            el.textContent = `Faltan ${daysLeft} días`;
        }
    });
});
