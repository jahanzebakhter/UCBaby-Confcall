# <h1 style="text-align:center">Peer to Peer Video Calling using WebRTC</h1>
>Caution: No error handling is implemented and there maybe some bugs, security issues and vulnerabilities.

## Technologies that are used in here
 

<ul>
    <li><a href="https://webrtc.org/"> WebRTC</a></li>
    <li><a href="https://spring.io/guides/gs/messaging-stomp-websocket/">Springboot WebSocket</a> as Signalling Server</li>
    <li> SockJS <a href="https://cdnjs.com/libraries/sockjs-client">CDN LINK</a> </li>
    <li> StompJS <a href="https://cdnjs.com/libraries/stomp.js">CDN LINK</a> </li>
</ul>

### Feel free to contact me if any help is needed.
<ul>

</ul>

## Instructions
### 1. Run with jvm arguments to provide port and default admin user and password. application.properties has place holders defined.
	-Dport=8443 -Dapp.user=User -Dapp.password=CustomPass" 
### 2. Open [https://localhost:8443/](https://localhost:8443/host) in browser. This is host computer
### 3. Enter your ID and Press Connect Button
### 4. Use another computer to access as a client to this application. https://hostComputerIP:8443/client. Use any clientd Id and PIN.
### 5. Host will show the clients connected. Host can pick any client to connect to. 
### 6. Call is initiated by the host. Clients only provide their connection / availability info. 

>Caution: No error handling is implemented and there maybe some bugs, security issues and vulnerabilities. 
