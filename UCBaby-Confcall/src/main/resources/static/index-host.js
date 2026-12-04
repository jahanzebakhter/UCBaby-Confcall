const localVideo = document.getElementById("localVideo");

const remoteVideo = document.getElementById("remoteVideo");
const localIdInp = document.getElementById("localId");
const connectBtn = document.getElementById("connectBtn");
const disconnectBtn = document.getElementById("disconnectBtn");



const callBtn = document.getElementById("callBtn");

const sendTextMessage = document.getElementById("sendTextMessage");

const messageToSend = document.getElementById("messageToSend");

const messageReceived = document.getElementById("messageReceived");


const videoSources = document.getElementById("videoSources");



const alreadyConnectedDialogBox = document.getElementById("alreadyConnectedDialogBox");

const closeAlreadyConnectedDialogBoxBtn = document.getElementById("closeAlreadyConnectedDialogBoxBtn");

const increaseVideoSizeBtn = document.getElementById("increaseVideoSizeBtn");
const decreaseVideoSizeBtn = document.getElementById("decreaseVideoSizeBtn");

const clientsJoinedAndWaiting = document.getElementById("clientsJoinedAndWaiting");
const clientStatus = document.getElementById("clientStatus");

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();


let topicCall ;
let topicOffer ;
let topicAnswer ;
let topicCandidate ;
let queueClientJoin;
let queueClientLeave;

let queueMessage;


let socket; 
let localStream;
let remoteStream;
let localPeer;
let remoteID;
let localID = "";
let stompClient;

let x=0;

// ICE Server Configurations
const iceServers = {
    iceServer: {
        urls: "stun:stun.l.google.com:19302"
    }
}

closeAlreadyConnectedDialogBoxBtn.addEventListener("click", () => {
  alreadyConnectedDialogBox.close();
});


	

// Trigger the browser warning if there are unsaved changes
window.addEventListener('beforeunload', (event) => {
  if (stompClient && stompClient.connected) {
    event.preventDefault();
    // Required for legacy browser support
    event.returnValue = ''; 
  }
});




localIdInp.addEventListener('input', (e) => {
  // Replaces anything that is NOT a letter or number with an empty string
  e.target.value = e.target.value.replace(/[^a-zA-Z0-9]/g, '');
});

	



function playBeep(frequency = 440, duration = 200, volume = 0.5) {
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.type = "sine"; // Options: "sine", "square", "sawtooth", "triangle"
  oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);

  gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.start();
  oscillator.stop(audioCtx.currentTime + duration / 1000);
}



	
	function resetCleanup()	
	{ 
		localIdInp.style.backgroundColor = "Crimson";
		disconnectBtn.disabled = true;
		connectBtn.disabled = false;

		if (clientsJoinedAndWaiting.options)
			 clientsJoinedAndWaiting.options.length= 0;
 

		//clientStatus.textContent = "Connected: " + remoteID;
		//clientStatus.style.backgroundColor = "Teal";

		callBtn.disabled = true;			
		
		clientStatus.textContent = "No Call or Call Disconnected With The Client " ;
		clientStatus.style.backgroundColor = "Crimson";
		
			
	}
	
	
	
	
	disconnectBtn.onclick = () =>  {
		disconnect ();
		playBeep(520, 150);			

		};
	
	
	
	 function disconnect ()	
	{ 
		//var socket = new SockJS('/websocket', {debug: false});
		//stompClient = Stomp.over(socket);
	
		if (remoteID){
			remoteID = null;
		}
		
		
		if (queueClientJoin){
				 queueClientJoin.unsubscribe() ;
				queueClientJoin =null;
			}

		if (queueClientLeave){
				 queueClientLeave.unsubscribe() ;
				queueClientLeave =null;
			}

		
			
		if (queueMessage){
				 queueMessage.unsubscribe() ;
				queueMessage =null;
			}
			
	
		if (topicCall){
				 topicCall.unsubscribe() ;
				topicCall =null;
			}

		if (topicOffer){
			 topicOffer.unsubscribe() ;
			topicOffer =null;
			}

		if (topicAnswer){
			 topicAnswer.unsubscribe() ;
			topicAnswer =null;
			}

		if (topicCandidate){
			 topicCandidate.unsubscribe() ;
			topicCandidate =null;
			}
	
	
		if (stompClient){
			//stompClient.close();
			 stompClient.disconnect(
				
				() =>

					{
					  console.log('Stomp Client Closed:');
					  resetCleanup();
					},	
				
					{'clientId': localID} 
				
				);
		
		 	}

		document.cookie = "session_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
		
		
			
		if (socket) {
	
		   // Close if it is open or still connecting
		   if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
		      socket.close(1000, "Resetting connection"); // 1000 = Normal Closure
		   }
		  
		 }	
		
	
	
		 if (localPeer)
		   {
				// Remove listeners to prevent zombie events firing during teardown
			   localPeer.onicecandidate = null;
			   localPeer.ontrack = null;
			   localPeer.onconnectionstatechange = null;
			   localPeer.oniceconnectionstatechange = null;
			   localPeer.onnegotiationneeded = null;
		
			   // Stop transceivers/senders (optional: only stop tracks if ending the call completely)
			   localPeer.getSenders().forEach((sender) => {
			     if (sender.track) {
			       // sender.track.stop(); // Uncomment ONLY if you want to turn off the camera/mic
			     }
			   });
		
			    localPeer.close();
			   localPeer = null;
			}
	
	}




	
	
			
connectBtn.onclick =  () => {

	 disconnect();
		
	// Connect to Websocket Server
    socket = new SockJS('/websocket', 
		{debug: false}	
	

	);

	
    stompClient = Stomp.over(socket);
	
	
	//stompClient.
    localID = localIdInp.value;
    console.log("My ID: " + localID);

	
	
	
	
	localPeer = new RTCPeerConnection(iceServers);
	

		stompClient.connect(
			{'clientId': localID}, 
			
			
			(frame) => {

	    	console.log("Frame is: " + frame);
			
			
			
			//***********************************************************************************************************************************************************************/ 
		
		  				
			// Get private chat messages
			queueMessage = stompClient.subscribe('/user/' + localID + "/queue/message", function (message) {
			    console.log('Received: ' + message.body);
				let json = JSON.parse(message.body);
				messageReceived.value = json.messageText;
			});
	
				
			
			
			//***********************************************************************************************************************************************************************/ 
	
			
			// Get Client Join Event
			//queueClientJoin = stompClient.subscribe('/user/' + localID + "/queue/clientJoin", function (message) {
			queueClientJoin = stompClient.subscribe('/topic/public' + '/clientJoin', function (message) {
			    console.log('Received: ' + message.body);
				let json = JSON.parse(message.body);
				console.log(json['sender']);
				//messageReceived.value = json['sender'];
			
			

				let option = new Option(json['sender'], json['sender']);
				 clientsJoinedAndWaiting.add(option);		
			
			});
			
			

					
			//***********************************************************************************************************************************************************************/ 

			
			// Client Leave Event
			queueClientLeave = stompClient.subscribe('/topic/public' + '/clientLeave', function (message) {
			    console.log('Received: ' + message.body);
				let json = JSON.parse(message.body);
				console.log(json['sender']);

					
				const optionToRemove = document.querySelector('#clientsJoinedAndWaiting option[value="' + json['sender'] +  '"] ');
				if (optionToRemove) {
				  optionToRemove.remove();
				}
			
				if (clientStatus.textContent.includes(remoteID))
					{
					clientStatus.textContent = "No Call or Call Disconnected With The Client " ;
					clientStatus.style.backgroundColor = "Crimson";
					}
					
			
			
			});
			
			
			
			
			//***********************************************************************************************************************************************************************/ 

        	topicCall = stompClient.subscribe('/user/' + localID + "/topic/call", (call) => {
            
			console.log("Call From: " + call.body)
            
			
			// do not accept any call client already connected
			//if (remoteID){
			
			alreadyConnectedDialogBox.showModal();
			return;
			
			//}
			
			/*
			remoteID = call.body;
            //console.log("Remote ID: " + call.body)

            localPeer.ontrack = (event) => {
                // Setting Remote stream in remote video element
                remoteVideo.srcObject = event.streams[0]
            }


            localPeer.onicecandidate = (event) => {
                if (event.candidate) {
                    var candidate = {
                        type: "candidate",
                        label: event.candidate.sdpMLineIndex,
                        id: event.candidate.candidate,
                    }
                    console.log("Sending Candidate")
                    console.log(candidate)
                    stompClient.send("/app/candidate", {}, JSON.stringify({
                        "toUser": call.body,
                        "fromUser": localID,
                        "candidate": candidate,
						"typeOfCall": "topic"
                    }))
                }
            }

			if (localPeer)
				{
					localPeer.getSenders().forEach((sender) => {
					  localPeer.removeTrack(sender);
					});
				}
						
			            
			// Adding Audio and Video Local Peer
            localStream.getTracks().forEach(track => {
                localPeer.addTrack(track, localStream);
            });
			
			
				
	            localPeer.createOffer().then(description => {
	                localPeer.setLocalDescription(description);
	                console.log("Setting Description" + description);
	                stompClient.send("/app/offer", {}, JSON.stringify({
	                    "toUser": call.body,
	                    "fromUser": localID,
	                    "offer": description
	                }))
	            })
				
				
				*/
	        });
	
			
			
			
			//***********************************************************************************************************************************************************************/ 
			
	        topicOffer= stompClient.subscribe('/user/' + localID + "/topic/offer", (offer) => {
	            console.log("Offer came");
	            var o = JSON.parse(offer.body)["offer"];
	            console.log(offer.body);
	            console.log(new RTCSessionDescription(o));
	            console.log(typeof (new RTCSessionDescription(o)));
	
				//peerConnection.setRemoteDescription(o);
				//This WebRTC snippet attaches an incoming remote media stream to an HTML	
				localPeer.ontrack = (event) => {
	                remoteVideo.srcObject = event.streams[0]
	            }
				
				//This snippet handles WebRTC ICE candidate gathering and signaling over a STOMP/WebSocket connection. 
				//When a local peer discovers a network path (an ICE candidate) to connect to a remote peer, onicecandidate triggers. 
				//This function packages that network information and sends it to the signaling server (/app/candidate) so the server can forward it to remoteID.

	            localPeer.onicecandidate = (event) => {
	                if (event.candidate) {
	                    var candidate = {
	                        type: "candidate",
	                        label: event.candidate.sdpMLineIndex,
	                        id: event.candidate.candidate,
	                    }
						
	                    console.log("Sending Candidate");
	                    console.log(candidate);
	                    
						stompClient.send("/app/candidate", {}, JSON.stringify({
	                        "toUser": remoteID,
	                        "fromUser": localID,
	                        "candidate": candidate,
							"typeOfCall": 'offer'							
	                    }));
						
						
	                }
	            }
	

				
				if (localPeer)
					{
						localPeer.getSenders().forEach((sender) => {
						  localPeer.removeTrack(sender);
						});
					}

				
								            
				// Adding Audio and Video Local Peer
	            localStream.getTracks().forEach(track => {
	                localPeer.addTrack(track, localStream);
	            });
				
	
	            localPeer.setRemoteDescription(new RTCSessionDescription(o));
				
	            localPeer.createAnswer().then(description => {
	                localPeer.setLocalDescription(description)
	                console.log("Setting Local Description")
	                console.log(description)
	                stompClient.send("/app/answer", {}, JSON.stringify({
	                    "toUser": remoteID,
	                    "fromUser": localID,
	                    "answer": description
	                }));
	
	            })
	        });
	
			
			//***********************************************************************************************************************************************************************/ 
				
			/*
			
	        	topicAnswer  = stompClient.subscribe('/user/' + localID+ "/topic/answer", (answer) => {
	            console.log("Answer Came")
	            var o = JSON.parse(answer.body)["answer"]
	            console.log(o)
	            localPeer.setRemoteDescription(new RTCSessionDescription(o))
				
				
				
	
	        });
			*/

			
						
			//***********************************************************************************************************************************************************************/ 
			
			
	            topicCandidate = stompClient.subscribe('/user/' + localID + "/topic/candidate", (answer) => {
	            console.log("Candidate Came")
	            var o = JSON.parse(answer.body)["candidate"]
	            console.log(o)
	            console.log(o["label"])
	            console.log(o["id"])
	            var iceCandidate = new RTCIceCandidate({
	                sdpMLineIndex: o["label"],
	                candidate: o["id"],
	            })
	            localPeer.addIceCandidate(iceCandidate);
				
				clientStatus.textContent = "Connected: to " + remoteID;
				clientStatus.style.backgroundColor = "Teal";

				callBtn.disabled = true;

				playBeep(2080, 150);			
				
				
	        });
	
			//***********************************************************************************************************************************************************************/ 
	

		}, 
		// Call backs for the connection close and Error Events
		 (error) => {
				    console.error('Connection abrputly lost, terminated or error occurred:', error);
					resetCleanup();
				}
												
				
		);

		

		disconnectBtn.disabled = false;
		connectBtn.disabled = true;
		localIdInp.style.backgroundColor = "Teal";
				
		playBeep(1040, 150);			

	
	
	}

	
	


callBtn.onclick = () => {
    
	
	remoteID = clientsJoinedAndWaiting.value;
	
	if (remoteID )
		{
			console.log("RemoteId :" + remoteID)
			console.log("LocalId :" + localID)

			stompClient.send("/app/call", {}, JSON.stringify({"callTo": remoteID , "callFrom": localID}))

			//remove from the current list
			
			//if (clientsJoinedAndWaiting.selectedIndex !== -1) {
			//  clientsJoinedAndWaiting.remove(clientsJoinedAndWaiting.selectedIndex);
			//}
			
			
						
		}
}


clientsJoinedAndWaiting.addEventListener("change", function() {
    if(clientsJoinedAndWaiting.value)
    {
		console.log("Client Id: " + clientsJoinedAndWaiting.value);
		callBtn.disabled = false;			
    }
	else
	{
		console.log("Client Id: " + clientsJoinedAndWaiting.value);
		callBtn.disabled = true;
		
	}

});





sendTextMessage.onclick = () => {
    stompClient.send("/app/privateMessage", {}, JSON.stringify({"messageTo": remoteID, 
																"messageFrom": localIdInp.value, 
																"messageText": messageToSend.value }) )
}









let increaseRemoteVideoSize = async() => {
  // 1. Get the current rendered width (or intrinsic videoWidth)
  currentRemoteVideoHeight = remoteVideo.offsetHeight; 
  
  // 2. Increase the width (e.g., by 100 pixels or 20%)
  remoteVideo.style.height = (currentRemoteVideoHeight + 40) + "px";
  //remoteVideo.style.width  = "auto"; // Maintains the original aspect ratio
}

let decreaseRemoteVideoSize = async() => {
  // 1. Get the current rendered width (or intrinsic videoWidth)
  currentRemoteVideoHeight = remoteVideo.offsetHeight; 
  
  // 2. Increase the width (e.g., by 100 pixels or 20%)
  remoteVideo.style.height = (currentRemoteVideoHeight - 40) + "px";
  //remoteVideo.style.width  = "auto"; // Maintains the original aspect ratio
}



let toggleCamera = async () => {
    let videoTrack = localStream.getTracks().find(track => track.kind === 'video')

    if(videoTrack.enabled){
        videoTrack.enabled = false
        document.getElementById('camera-btn').style.backgroundColor = 'Crimson'
    }else{
        videoTrack.enabled = true
        document.getElementById('camera-btn').style.backgroundColor = 'Teal'
    }
}

let toggleMic = async () => {
    let audioTrack = localStream.getTracks().find(track => track.kind === 'audio')
	//console.log ('toggle mic');
	
    if(audioTrack.enabled){
        audioTrack.enabled = false
        document.getElementById('mic-btn').style.backgroundColor = 'Crimson'
    }else{
        audioTrack.enabled = true
        document.getElementById('mic-btn').style.backgroundColor = 'Teal'
    }
	
}







(async () => 
{
	
await navigator.mediaDevices.getUserMedia({video: true, audio: true})
    .then(stream => {
        localStream = stream

        // console.log(stream.getTracks()[0])
        // console.log(stream.getTracks()[1])
        // console.log(localStream.getTracks()[0])
        // console.log(localStream.getTracks()[1])

        localVideo.srcObject = stream;
        // access granted, stream is the webcam stream
    })
    .catch(error => {
        // access denied or error occurred
        console.log(error)
    });


	//navigator.mediaDevices.getUserMedia({ video: true });

	const devices = await navigator.mediaDevices.enumerateDevices();
	const videoCameras = devices.filter(device => device.kind === 'videoinput');

	//console.log(videoCameras);	

	videoSources.replaceChildren();

	for (var i = 0; i < videoCameras.length; i++) 
		{

		//console.log(videoCameras[i].deviceId  + "   " + videoCameras[i].label);

		const option = new Option(videoCameras[i].label, videoCameras[i].deviceId);
		 videoSources.add(option);		
			
		}	
	 videoSources.selectedIndex = 0;
	
	} )();

	





let switchVideoSource = async () => {
	//let videoTrack = localStream.getTracks().find(track => track.kind === 'video')



	//let oldCameraMode = null;
	

	let  initialStream = localVideo.srcObject;
		
	if ( initialStream != null)
				
	{
		var tracks = initialStream.getTracks();

		  for (var i = 0; i < tracks.length; i++) {
		    
			//oldCameraMode = track.getSettings().facingMode;
			
			//console.log("Old Camera Mode: " + oldCameraMode);			
			//console.log(tracks[i].getCapabilities);
			
		    tracks[i].stop();
			tracks[i].enabled = false;

		  }
					
	}  
	
	
	
	
	
	
		// Stop the initial stream if you plan to open specific cameras explicitly
	/* initialStream.getTracks().forEach((track) => 
									{track.stop();
									track.enabled = false;								
									
									}
								);	
	*/
	
	

	localVideo.srcObject = null;

	
	
		
	if (videoSources.selectedIndex + 1 >= videoSources.length ) 
		videoSources.selectedIndex = 0;
	else	
		videoSources.selectedIndex = videoSources.selectedIndex + 1;

	
	console.log(videoSources.value);
	
		
	await navigator.mediaDevices.getUserMedia({
	        video: { deviceId: { exact: videoSources.value } },
	        audio: true,
	      })	

	  		    .then(stream => {
	  		        localStream = stream;

	  		        localVideo.srcObject = stream;
	  		        // access granted, stream is the webcam stream
	  		    })
	  		    .catch(error => {
	  		        // access denied or error occurred
	  		        console.log(error);
	  		    });
	
 		

}








increaseVideoSizeBtn.addEventListener('click', increaseRemoteVideoSize); 
decreaseVideoSizeBtn.addEventListener('click', decreaseRemoteVideoSize); 


document.getElementById('camera-btn').addEventListener('click', toggleCamera);
document.getElementById('mic-btn').addEventListener('click', toggleMic);

document.getElementById('switchVideo-btn').addEventListener('click', switchVideoSource);
