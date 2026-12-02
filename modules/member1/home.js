function moveCards(direction) {
    const track = document.getElementById('cardsMove');
    track.scrollBy({ left: direction * 236, behavior: 'smooth' });
  }