/*
document.addEventListener('DOMContentLoaded', () => {
    const carouselSlide = document.querySelector('.carousel-slide');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const projectCards = document.querySelectorAll('.project-card');

    if (!carouselSlide || projectCards.length === 0) {
        console.error("No se encontraron los elementos del carrusel. Asegúrate de que las clases y los IDs en el HTML sean correctos.");
        return;
    }

    let counter = 0;
    
    // Función para obtener el ancho del carrusel dinámicamente
    const getSlideWidth = () => projectCards[0].clientWidth;

    // Ajusta la posición del carrusel
    const updateCarousel = () => {
        carouselSlide.style.transition = "transform 0.5s ease-in-out";
        carouselSlide.style.transform = `translateX(${-getSlideWidth() * counter}px)`;
    };

    nextBtn.addEventListener('click', () => {
        if (counter >= projectCards.length - 1) {
            // No avanza si ya está en la última tarjeta
            return;
        }
        counter++;
        updateCarousel();
    });

    prevBtn.addEventListener('click', () => {
        if (counter <= 0) {
            // No retrocede si ya está en la primera tarjeta
            return;
        }
        counter--;
        updateCarousel();
    });

    // Vuelve a calcular el ancho del carrusel si el tamaño de la ventana cambia
    window.addEventListener('resize', updateCarousel);
});
*/
