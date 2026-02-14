
const socket = io();
let userData = {};

function enterChat() {
    userData.user = document.getElementById('djName').value;
    userData.club = document.getElementById('clubName').value;
    userData.icon = document.getElementById('icon').value;

    document.getElementById('login').style.display = 'none';
    document.getElementById('chat').style.display = 'block';

    socket.emit('join');
}

function sendMessage() {
    const input = document.getElementById('msgInput');
    const fileInput = document.getElementById('fileInput');

    if (fileInput.files.length > 0) {
        const formData = new FormData();
        formData.append('file', fileInput.files[0]);

        fetch('/upload', {
            method: 'POST',
            body: formData
        })
        .then(res => res.json())
        .then(data => {
            socket.emit('message', {...userData, content: data.filePath, type: 'file'});
        });

        fileInput.value = '';
    } else if (input.value) {
        socket.emit('message', {...userData, content: input.value, type: 'text'});
        input.value = '';
    }
}

socket.on('loadMessages', (messages) => {
    messages.forEach(displayMessage);
});

socket.on('message', (data) => {
    displayMessage(data);
});

socket.on('typing', (user) => {
    document.getElementById('typing').innerText = user + " is typing...";
    setTimeout(() => document.getElementById('typing').innerText = "", 2000);
});

function displayMessage(data) {
    const div = document.createElement('div');
    if (data.type === 'file') {
        div.innerHTML = `${data.icon} <b>${data.user}</b> (${data.club}): <a href="${data.content}" target="_blank">Shared File</a>`;
    } else {
        div.innerHTML = `${data.icon} <b>${data.user}</b> (${data.club}): ${data.content}`;
    }
    document.getElementById('messages').appendChild(div);
}
