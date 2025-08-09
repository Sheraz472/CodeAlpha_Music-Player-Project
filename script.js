const audio = document.getElementById('audio');
const playBtn = document.getElementById('play');
const nextBtn = document.getElementById('next');
const prevBtn = document.getElementById('prev');
const titleEl = document.getElementById('title');
const artistEl = document.getElementById('artist');
const coverEl = document.getElementById('cover');
const progress = document.getElementById('progress');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const volumeEl = document.getElementById('volume');
const playlistEl = document.getElementById('playlist');
const autoplayCheckbox = document.getElementById('autoplay');
const playbackRate = document.getElementById('playbackRate');

const songs = [
  {src: 'songs/Dhun Saiyaara 320 kbps.mp3', title: 'Dhun', artist: 'Arijit Singh', cover: 'images/Dhun C Image.jpeg'},
  {src: 'songs/Title Track Saiyaara 320 kbps.mp3', title: 'Title Track Saiyaara', artist: 'Faheem Abdullah', cover: 'images/Saiyaara C Image.jpeg'},
  {src: 'songs/Tum Ho Toh Saiyaara 320 kbps.mp3', title: 'Tum Ho Toh', artist: 'Vishal Mishra, Hansika Pareek', cover: 'images/Tum Ho C Image.jpeg'}
];

let currentIndex = 0;
let isPlaying = false;
let raf = null;

function loadTrack(index){
  const s = songs[index];
  audio.src = s.src;
  titleEl.textContent = s.title;
  artistEl.textContent = s.artist;
  coverEl.src = s.cover;
  // update active class in playlist
  document.querySelectorAll('.track').forEach((t,i)=> {
    t.classList.toggle('active', i === index);
  });
  audio.load();
}

function playPause(){
  if(audio.src === '') loadTrack(currentIndex);
  if(isPlaying){ audio.pause(); }
  else { audio.play(); }
}

playBtn.addEventListener('click', ()=>{
  playPause();
});

nextBtn.addEventListener('click', ()=>{
  currentIndex = (currentIndex + 1) % songs.length;
  loadTrack(currentIndex);
  if(isPlaying || autoplayCheckbox.checked) audio.play();
});

prevBtn.addEventListener('click', ()=>{
  currentIndex = (currentIndex - 1 + songs.length) % songs.length;
  loadTrack(currentIndex);
  if(isPlaying || autoplayCheckbox.checked) audio.play();
});

audio.addEventListener('play', ()=>{
  isPlaying = true;
  playBtn.textContent = '⏸';
  startProgressUpdater();
});

audio.addEventListener('pause', ()=>{
  isPlaying = false;
  playBtn.textContent = '▶️';
  cancelAnimationFrame(raf);
});

audio.addEventListener('ended', ()=>{
  isPlaying = false;
  playBtn.textContent = '▶️';
  cancelAnimationFrame(raf);
  if(autoplayCheckbox.checked){
    nextBtn.click();
  }
});

audio.addEventListener('loadedmetadata', ()=>{
  progress.max = Math.floor(audio.duration);
  durationEl.textContent = formatTime(audio.duration);
});

function formatTime(sec){
  if (!isFinite(sec)) return '0:00';
  const m = Math.floor(sec/60);
  const s = Math.floor(sec%60);
  return m + ':' + String(s).padStart(2,'0');
}

function startProgressUpdater(){
  function update(){
    progress.value = Math.floor(audio.currentTime);
    currentTimeEl.textContent = formatTime(audio.currentTime);
    raf = requestAnimationFrame(update);
  }
  raf = requestAnimationFrame(update);
}

progress.addEventListener('input', ()=>{
  audio.currentTime = progress.value;
});

volumeEl.addEventListener('input', ()=>{
  audio.volume = volumeEl.value;
});

playbackRate.addEventListener('change', ()=>{
  audio.playbackRate = parseFloat(playbackRate.value);
});

// Build playlist UI
songs.forEach((s, i) => {
  const tr = document.createElement('div');
  tr.className = 'track';
  tr.innerHTML = `
    <img src="${s.cover}" alt="${s.title}">
    <div class="meta"><h4>${s.title}</h4><p>${s.artist}</p></div>
    <div class="dur" data-index="${i}"></div>
  `;
  tr.addEventListener('click', ()=> {
    currentIndex = i;
    loadTrack(i);
    audio.play();
  });
  playlistEl.appendChild(tr);
});

// Initialize
loadTrack(0);
volumeEl.value = 0.8;
audio.volume = 0.8;
