export function initImageViewer() {
    const modal = document.getElementById('imageViewerModal');
    const modalImg = document.getElementById('modalFullImage');
    const captionText = document.getElementById('modalImageCaption');
    const closeBtn = document.getElementById('closeImageViewer');
    if (!modal || !modalImg || !captionText) return;

    const closeModal = () => {
        modal.style.opacity = '0';
        window.setTimeout(() => {
            modal.style.display = 'none';
            modalImg.src = '';
        }, 300);
    };

    document.addEventListener('click', event => {
        const target = event.target;
        if (target.classList.contains('zoomable-img')
            || (target.tagName === 'IMG' && target.closest('.image-preview-container'))) {
            modal.style.display = 'flex';
            window.setTimeout(() => { modal.style.opacity = '1'; }, 10);
            modalImg.src = target.src;
            captionText.innerHTML = target.alt || '';
        }
    });

    closeBtn?.addEventListener('click', closeModal);
    modal.addEventListener('click', event => {
        if (event.target === modal) closeModal();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && modal.style.display === 'flex') closeModal();
    });
}
