console.log("Script is running...")

let currentSong = new Audio();

let songs;
let currFolder;

// Time converter for Song Duration 
function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

async function getSongs(folder) {
    currFolder = folder
    a = await fetch(`http://192.168.0.128:3000/songs/${folder}/`)
    let response = await a.text()


    let div = document.createElement("div")
    div.innerHTML = response;
    let as = div.getElementsByTagName("a")

    songs = []
    for (let i = 0; i < as.length; i++) {
        const element = as[i];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href.split(`/songs/${folder}/`)[1])    //This takes the 1st item of the splitted part which is the part after /songs/
        }
    }

    // Show all the songs in playlist 
    songUL = document.querySelector(".songList").getElementsByTagName("ul")[0]
    songUL.innerHTML = ""
    for (const song of songs) {

        songUL.innerHTML = songUL.innerHTML +
            `<li>
                        <img class="invert" src="./assets/images/music.svg" alt="">
                        <div class="info">
                            <div>${song.replaceAll("%20", (" "))} </div>
                            <div>Swaraj</div>
                        </div>
                        <div class="playnow">
                            <span>Play Now</span>
                            <img class="invert" src="./assets/images/play.svg" alt="">
                        </div>
                    </li>`;
    }


    // Attach a event listener to each song

    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", element => {
            playMusic(e.querySelector(".info").getElementsByTagName("div")[0].innerText)

        })
    });

    return songs

}

const playMusic = (track, pause = false) => {

    currentSong.src = `/songs/${currFolder}/` + track
    if (!pause) {
        currentSong.play();
        play.src = "/assets/images/pause.svg"
    }
    document.querySelector(".songinfo").innerHTML = decodeURI(track);
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
}


async function displayAlbum() {
    let a = await fetch(`http://192.168.0.128:3000/songs/`)
    let response = await a.text()
    div = document.createElement("div");
    div.innerHTML = response;
    let anchors = Array.from(div.getElementsByTagName("a"));
    for (let index = 0; index < anchors.length; index++) {
        const e = anchors[index];
        if (e.href.includes("/songs/")) {
            let folder = e.href.split("/").slice(-2)[0]
            
            //get the metadata of the folder
            let a = await fetch(`http://192.168.0.128:3000/songs/${folder}/info.json`)
            let response = await a.json()

            let cardContainer = document.querySelector(".cardContainer")
            cardContainer.innerHTML = cardContainer.innerHTML +
                `<div data-folder="${response.folder}" class="card rounded">
                        <div class="play">
                            <img src="./assets/images/playButton.svg" alt="">
                        </div>
                        <img class="coverImage" src="./songs/${folder}/cover.jpg" alt="">
                        <h4>${response.title}</h4>
                        <p>${response.description}</p>
                    </div>`
        }
    }

    // Load the playlist whenever card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => {

        e.addEventListener("click", async () => {
            songs = await getSongs(e.dataset.folder)
            currentSong.pause()
            playMusic(songs[0])

        })
    })

}

async function main() {



    // Get the list of songs 
    await getSongs("Bengali")

    playMusic(songs[0], true)


    // Display album on the page
    displayAlbum()

    // Attch event listener to the song buttons 
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play()
            play.src = "/assets/images/pause.svg"
        } else {
            currentSong.pause()
            play.src = "/assets/images/play.svg"
        }
    })

    // Listen for timeupdate in .songtime
    currentSong.addEventListener("timeupdate", () => {

        document.querySelector(".songtime").innerHTML = `${formatTime(currentSong.currentTime)} / ${formatTime(currentSong.duration)}`;
        document.querySelector(".circle").style.left = ((currentSong.currentTime / currentSong.duration) * 100) + "%"

    })

    // Add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {

        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;

        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = (percent * currentSong.duration) / 100
    });

    // Add event listener for hamburger
    document.body.querySelector(".hamburger").addEventListener("click", () => {
        document.body.querySelector(".left").style.left = "0";
    })

    // Add event listener for close button 
    document.querySelector(".close").addEventListener("click", () => {
        document.body.querySelector(".left").style.left = "-100%";
    })

    // Add a event listener for previous and next 
    previous.addEventListener("click", () => {
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        if (index - 1 >= 0) {
            currentSong.pause()
            playMusic(songs[index - 1])
        }
    })

    next.addEventListener("click", () => {

        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        if (index + 1 < songs.length) {
            currentSong.pause()
            playMusic(songs[index + 1])
        }
    })

    // Add event listener to volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {

        currentSong.volume = e.target.value / 100
    })

    //Add event listener to mute the track
    document.querySelector(".volume > img").addEventListener("click", (e) => {

        if (e.target.src.includes("/volume.svg")) {
            e.target.src = e.target.src.replace("/volume.svg", "/mute.svg")
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0
            currentSong.volume = 0;

        }

        else {
            e.target.src = e.target.src.replace("/mute.svg", "/volume.svg")
            document.querySelector(".range").getElementsByTagName("input")[0].value = 10
            currentSong.volume = 0.1;
        }



    })



}


main()

