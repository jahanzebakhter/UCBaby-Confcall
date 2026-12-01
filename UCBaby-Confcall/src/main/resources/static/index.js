const localVideo = document.getElementById("localVideo");

const remoteVideo = document.getElementById("remoteVideo");
const localIdInp = document.getElementById("localId");
const connectBtn = document.getElementById("connectBtn");
const remoteIdInp = document.getElementById("remoteId");

const callBtn = document.getElementById("callBtn");
const testConnection = document.getElementById("testConnection");

const sendTextMessage = document.getElementById("sendTextMessage");

const messageToSend = document.getElementById("messageToSend");

const messageReceived = document.getElementById("messageReceived");


const getSubscribedUsers = document.getElementById("getSubscribedUsersBtn");
const switchVideoSrcBtn = document.getElementById("switchVideoSrcBtn");


const alreadyConnectedDialogBox = document.getElementById("alreadyConnectedDialogBox");

const closeAlreadyConnectedDialogBoxBtn = document.getElementById("closeAlreadyConnectedDialogBoxBtn");


let topicCall ;
let topicOffer ;
let topicAnswer ;
let topicCandidate ;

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


navigator.mediaDevices.getUserMedia({video: true, audio: true})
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


	disconnectBtn.onclick = disconnect ;
	
	 
	function disconnect ()	
	{ 
		//var socket = new SockJS('/websocket', {debug: false});
		//stompClient = Stomp.over(socket);
	
		if (remoteID){
			remoteID = null;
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
			stompClient.disconnect();
			stompClient = null;
			}

		document.cookie = "session_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
		
		
			
		if (socket) {
		   socket.onopen = null;
		   socket.onmessage = null;
		   socket.onerror = null;
		   socket.onclose = null;
	
		   // Close if it is open or still connecting
		   if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
		     socket.close(1000, "Resetting connection"); // 1000 = Normal Closure
		   }
		   socket = null;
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


	
			
connectBtn.onclick = () => {

	disconnect();
		
	// Connect to Websocket Server
    socket = new SockJS('/websocket', {debug: false});
    stompClient = Stomp.over(socket);
	//stompClient.
    localID = localIdInp.value;
    console.log("My ID: " + localID);

	localPeer = new RTCPeerConnection(iceServers);
	
	
	stompClient.connect({'clientId': localID}, frame => {

	    console.log("Frame is: " + frame);
			
			
		
		//***********************************************************************************************************************************************************************/ 
	
	  		/*		
		// Get private chat messages
		stompClient.subscribe('/user/' + localID + "/queue", function (message) {
		    console.log('Received: ' + message.body);
			let json = JSON.parse(message.body);
			messageReceived.value = json.messageText;
		});

			*/
		
		
		//***********************************************************************************************************************************************************************/ 
		


        	topicCall = stompClient.subscribe('/user/' + localID + "/topic/call", (call) => {
            
			console.log("Call From: " + call.body)
            // client already connected
			if (remoteID){
				alreadyConnectedDialogBox.showModal();
				return;
			}
			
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
	                    console.log("Sending Candidate")
	                    console.log(candidate)
	                    stompClient.send("/app/candidate", {}, JSON.stringify({
	                        "toUser": remoteID,
	                        "fromUser": localID,
	                        "candidate": candidate,
							"typeOfCall": "offer"							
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
			
			
			
			
			
	        	topicAnswer  = stompClient.subscribe('/user/' + localID+ "/topic/answer", (answer) => {
	            console.log("Answer Came")
	            var o = JSON.parse(answer.body)["answer"]
	            console.log(o)
	            localPeer.setRemoteDescription(new RTCSessionDescription(o))
	
	        });
	
			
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
	            localPeer.addIceCandidate(iceCandidate)
	        });
	
	
			
			
	        // TODO: Not manually registering the user
			//stompClient.send("/app/addUser", {}, localIdInp.value)

		});
	

		
				
    }



callBtn.onclick = () => {
    remoteID = remoteIdInp.value
	console.log("RemoteId :" + remoteID)
	console.log("LocalId" + localID)
	
    stompClient.send("/app/call", {}, JSON.stringify({"callTo": remoteIdInp.value, "callFrom": localID}))
}

testConnection.onclick = () => {
    stompClient.send("/app/testServer", {}, "Test Server")
}

getSubscribedUsers.onclick = () => {
    stompClient.send("/app/subscribedUsers", {}, "Test Get Subscriber User")
}


sendTextMessage.onclick = () => {
    stompClient.send("/app/privateMessage", {}, JSON.stringify({"messageTo": remoteIdInp.value, 
																"messageFrom": localIdInp.value, 
																"messageText": messageToSend.value }) )
}




switchVideoSrcBtn.onclick = () => {
	//let videoTrack = localStream.getTracks().find(track => track.kind === 'video')

	
	let  inFunclocalStream = localVideo.srcObject;

	let oldCameraMode = null;
	if ( inFunclocalStream != null)
	{
		var tracks = inFunclocalStream.getTracks();

		  for (var i = 0; i < tracks.length; i++) {
		    var track = tracks[i];
			oldCameraMode = track.getSettings().facingMode;
			//console.log(settings.facingMode);
		    track.stop();
			track.enabled = false;

		  }
					
		localVideo.srcObject = null;

	}  

	
	/*
	
	let environmentCamera = 0;
	navigator.mediaDevices.getUserMedia( 
		
		{  
						video: {
						        facingMode: {
						            exact: 'environment'
						        }
						    }
							, 
						
						audio: true
		}
	) 

	.then(  stream => 
					{ 
					console.log('fulfilled');	
					environmentCamera = 1;
					//console.log(environmentCamera);	

					},
			
			() => { 
					console.log('rejected');	
					environmentCamera = 2;

				}
		);
	
	*/
	
	  if (oldCameraMode === 'user'  )
		{
			
			
		navigator.mediaDevices.getUserMedia(
			{  
				video: {
				        facingMode: {
				            exact: 'environment'
				        }
				    }
					, 
				
				audio: true
			}
		
			)
		    .then(stream => {
		       localStream = stream


		        localVideo.srcObject = stream;
		        // access granted, stream is the webcam stream
		    })
		    .catch(error => {
		        // access denied or error occurred
		        console.log(error)
		    });
			
		}
		
		
		if (oldCameraMode === 'environment'  || oldCameraMode == null)
		{

			navigator.mediaDevices.getUserMedia(
					{  
						video: {
						        facingMode: {
						            exact: 'user'
						        }
						    }
							, 
						
						audio: true
					}
				
					)

			    .then(stream => {
			        localStream = stream

	

			        localVideo.srcObject = stream;
			        // access granted, stream is the webcam stream
			    })
			    .catch(error => {
			        // access denied or error occurred
			        console.log(error)
			    });

		
		}
		
}



let toggleCamera = async () => {
    let videoTrack = localStream.getTracks().find(track => track.kind === 'video')

    if(videoTrack.enabled){
        videoTrack.enabled = false
        document.getElementById('camera-btn').style.backgroundColor = 'red'
    }else{
        videoTrack.enabled = true
        document.getElementById('camera-btn').style.backgroundColor = 'green'
    }
}

let toggleMic = async () => {
    let audioTrack = localStream.getTracks().find(track => track.kind === 'audio')
	//console.log ('toggle mic');
	
    if(audioTrack.enabled){
        audioTrack.enabled = false
        document.getElementById('mic-btn').style.backgroundColor = 'red'
    }else{
        audioTrack.enabled = true
        document.getElementById('mic-btn').style.backgroundColor = 'green'
    }
	
}

/*
// Adding Audio and Video Local Peer
localStream.getTracks().forEach(track => {
    localPeer.addTrack(track, localStream);
});

*/





document.getElementById('camera-btn').addEventListener('click', toggleCamera)
document.getElementById('mic-btn').addEventListener('click', toggleMic)

