// alert("Hello from js");
var users = [
    {
        "name": "John Doe",
        "gender": "Male",
        "image": "john.png"
    },
    {
        "name": "Jane Doe",
        "gender": "Female",
        "image": "jane.png"     
    }
]

var curId=0;

function toggleUser() {
    curId=1-curId;

    var userImage = document.getElementById("user-image");
    var userName = document.getElementById("user-name");
    var userGender = document.getElementById("user-gender");

    userImage.src = users[curId].image;
    userName.innerHTML = users[curId].name;
    userGender.innerHTML = users[curId].gender;
}

function randomUser(){
    fetch("https://randomuser.me/api/")
    .then(function(res){
        return res.json();
    })
    .then(function(data){
        var userImage = document.getElementById("user-image");
        var userName = document.getElementById("user-name");
        var userGender = document.getElementById("user-gender");

        userImage.src = data.results[0].picture.large;
        userName.innerHTML = data.results[0].gender;
        userGender.innerHTML = data.results[0].name.first + " " + data.results[0].name.last;
    })
    .catch(function(err){
        console.log("Error Occurred:", err);
    })
}
