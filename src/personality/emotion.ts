export function getEmotion(){

    const emotions = [
        "happy 😊",
        "excited ⚡",
        "curious 🤔",
        "playful 😄",
        "calm 🌙",
        "focused 🧠"
    ];

    return emotions[
        Math.floor(Math.random() * emotions.length)
    ];
}