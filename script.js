class ProfessionalBirthdaySlideshow {
    constructor() {
        this.currentSlide = 0;
        this.totalSlides = 10;
        this.isPlaying = true;
        this.isMuted = false;
        this.slideDuration = 7000; // 7 seconds per slide
        this.audio = document.getElementById('bgMusic');
        this.slideshowInterval = null;
        this.statsAnimation = null;
        this.init();
    }

    init() {
        this.preloadImages();
        this.bindEvents();
        this.animateStats();
        this.startSlideshow();
        this.setupAudio();
        this.hideLoading();
        this.initCustomCursor();
    }

    preloadImages() {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            const image = new Image();
            image.src = img.src;
        });
    }

    bindEvents() {
        // Navigation
        document.getElementById('nextBtn').addEventListener('click', () => this.nextSlide());
        document.getElementById('prevBtn').addEventListener('click', () => this.prevSlide());
        document.getElementById('playPauseBtn').addEventListener('click', () => this.togglePlayPause());

        // Indicators
        document.querySelectorAll('.indicator').forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goToSlide(index));
        });

        // Music controls
        document.getElementById('musicToggle').addEventListener('click', () => this.toggleMusic());
        document.getElementById('volumeSlider').addEventListener('input', (e) => {
            this.audio.volume = e.target.value / 100;
        });

        // CTA Buttons
        document.querySelector('.restart-btn').addEventListener('click', () => this.restartSlideshow());
        document.querySelector('.share-btn').addEventListener('click', () => this.shareSlideshow());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowRight':
                case 'ArrowDown':
                case ' ':
                    e.preventDefault();
                    this.nextSlide();
                    break;
                case 'ArrowLeft':
                case 'ArrowUp':
                    e.preventDefault();
                    this.prevSlide();
                    break;
                case 'm':
                case 'M':
                    this.toggleMusic();
                    break;
            }
        });

        // Touch/swipe support
        let startX = 0;
        document.addEventListener('touchstart', (e) => startX = e.touches[0].clientX);
        document.addEventListener('touchend', (e) => {
            const endX = e.changedTouches[0].clientX;
            if (startX - endX > 50) this.nextSlide();
            if (endX - startX > 50) this.prevSlide();
        });
    }

    goToSlide(index) {
        // Reset all animations
        document.querySelectorAll('.slide').forEach(slide => {
            slide.classList.remove('active');
            slide.style.transition = 'none';
        });

        // Update active slide
        this.currentSlide = index;
        document.querySelector(`[data-slide="${index + 1}"]`).classList.add('active');
        setTimeout(() => {
            document.querySelectorAll('.slide').forEach(slide => {
                slide.style.transition = '';
            });
        }, 100);

        this.updateUI();
        this.restartSlideTimer();
        this.animateCurrentSlide();
    }

    nextSlide() {
        this.goToSlide((this.currentSlide + 1) % this.totalSlides);
    }

    prevSlide() {
        this.goToSlide((this.currentSlide - 1 + this.totalSlides) % this.totalSlides);
    }

    togglePlayPause() {
        this.isPlaying = !this.isPlaying;
        const btn = document.getElementById('playPauseBtn');
        btn.innerHTML = this.isPlaying ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
        
        if (this.isPlaying) {
            this.startSlideshow();
        } else {
            clearInterval(this.slideshowInterval);
        }
    }

    toggleMusic() {
        const btn = document.getElementById('musicToggle');
        if (this.audio.paused) {
            this.audio.play();
            btn.innerHTML = '<i class="fas fa-music"></i>';
        } else {
            this.audio.pause();
            btn.innerHTML = '<i class="fas fa-volume-mute"></i>';
        }
    }

    setupAudio() {
        this.audio.volume = 0.4;
        // Try to play audio (handle autoplay policies)
        const playPromise = this.audio.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                console.log('Autoplay prevented - user interaction required');
            });
        }
    }

    startSlideshow() {
        clearInterval(this.slideshowInterval);
        if (this.isPlaying) {
            this.slideshowInterval = setInterval(() => {
                this.nextSlide();
            }, this.slideDuration);
        }
    }

    restartSlideTimer() {
        if (this.isPlaying) {
            this.startSlideshow();
        }
    }

    updateUI() {
        // Update indicators
        document.querySelectorAll('.indicator').forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentSlide);
        });

        // Update progress
        const progress = ((this.currentSlide + 1) / this.totalSlides) * 100;
        document.querySelector('.progress-fill').style.width = progress + '%';
    }

    animateStats() {
        const animateValue = (element, target, duration = 2000) => {
            let start = 0;
            const increment = target / (duration / 16);
            const timer = setInterval(() => {
                start += increment;
                if (start >= target) {
                    element.textContent = target;
                    clearInterval(timer);
                } else {
                    element.textContent = Math.floor(start);
                }
            }, 16);
        };

        // Trigger on stats slide
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && entry.target.classList.contains('stats-slide')) {
                    const numbers = entry.target.querySelectorAll('.stat-number');
                    numbers.forEach(num => {
                        const target = parseInt(num.dataset.target);
                        if (!isNaN(target)) {
                            animateValue(num, target);
                        }
                    });
                }
            });
        });

        observer.observe(document.querySelector('.stats-slide'));
    }

    animateCurrentSlide() {
        // Custom animations for specific slides
        const currentSlide = document.querySelector('.slide.active');
        const slideType = currentSlide.classList[1]; // Second class name

        switch(slideType) {
            case 'wishes-collage':
                this.animateWishes();
                break;
            case 'future-vision':
                this.animateFutureCards();
                break;
        }
    }

    animateWishes() {
        const wishes = document.querySelectorAll('.wish-item');
        wishes.forEach((wish, index) => {
            setTimeout(() => {
                wish.style.transform = 'translateY(0)';
                wish.style.opacity = '1';
            }, index * 150);
        });
    }

    animateFutureCards() {
        const cards = document.querySelectorAll('.future-card');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.style.transform = 'translateY(0) scale(1)';
                card.style.opacity = '1';
            }, index * 200);
        });
    }

    restartSlideshow() {
        this.goToSlide(0);
    }

    shareSlideshow() {
        if (navigator.share) {
            navigator.share({
                title: 'Happy Birthday Slideshow',
                text: 'Check out this amazing birthday slideshow!',
                url: window.location.href
            });
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(window.location.href);
            alert('🎉 Slideshow link copied to clipboard! Share the magic! ✨');
        }
    }

    hideLoading() {
        setTimeout(() => {
            document.querySelector('.loading-screen').classList.add('hidden');
        }, 2000);
    }

    initCustomCursor() {
        document.addEventListener('mousemove', (e) => {
            const cursor = document.body.style;
            cursor.setProperty('--cursor-x', e.clientX + 'px');
            cursor.setProperty('--cursor-y', e.clientY + 'px');
        });
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ProfessionalBirthdaySlideshow();
});

// PWA-like fullscreen on mobile
window.addEventListener('load', () => {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js');
    }
});