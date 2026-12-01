package com.example.webrtc;

import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectEvent;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import com.example.webrtc.messageDomain.ChatMessage;
import com.example.webrtc.messageDomain.MessageType;
import com.example.webrtc.messageDomain.UserMap;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
@RequiredArgsConstructor
public class WebSocketEventListener {


	
    private final SimpMessageSendingOperations messagingTemplate;

    private static Logger logger = LoggerFactory.getLogger(WebSocketEventListener.class);

    @Autowired 
	@Qualifier ("UserMap")
	UserMap users;
	
	  
    @EventListener
    public void handleWebSocketConnectListener(SessionConnectEvent event) {
    	//logger.info("HandleWebSocketConnectListener Received a new web socket connection");
    	logger.info("Session connect event:  handleWebSocketConnectListener Event: " + event.getMessage( ).toString() ) ;

        StompHeaderAccessor headerAccessor = StompHeaderAccessor.wrap(event.getMessage());
        
        List <String >nativeHeaderAttributesClientId = headerAccessor.getNativeHeader("clientId");
        String sessionId = headerAccessor.getSessionId();


    	         
        if (sessionId != null) {
 
            var chatMessage =  ChatMessage.builder()
            		.type(MessageType.JOIN)
                    .sender(nativeHeaderAttributesClientId.get(0))
                    .build();
            
            
            
            messagingTemplate.convertAndSend("/topic/public/clientJoin", chatMessage);       
        }
        
    	       
        
       // users.getUserMap().put(sessionId, nativeHeaderAttributesClientId.get(0));
        
        //headerAccessor.getSessionAttributes().put("username", );    
        
    }


    
    
    @EventListener
    public void handleWebSocketDisconnectListener(SessionDisconnectEvent event) {
        StompHeaderAccessor headerAccessor = StompHeaderAccessor.wrap(event.getMessage());

    	//StompHeaderAccessor headerAccessor= StompHeaderAccessor.wrap(message);
        
        List <String> nativeHeaderAttributesClientId = headerAccessor.getNativeHeader("clientId");
        String sessionId = headerAccessor.getSessionId();
        
        
    	logger.info("user session disconnected session: " + sessionId);
       
        if (sessionId != null) {
  
            var chatMessage =  ChatMessage.builder()
            		.type(MessageType.LEAVE)
                    .sender(users.getUserMap().get(sessionId))
                    .build();
            
            users.getUserMap().remove(sessionId)  ;
            
            messagingTemplate.convertAndSend("/topic/public/clientLeave", chatMessage);
        }
    }
    


    
    /*
     * 
     * 
     * 
     * 

    
    @EventListener
    private void handleSessionConnected(SessionConnectEvent event) {
    	logger.info("2 Session Connected: " + event);

    }      
      
      
      
      @EventListener

    private void handleSessionDisconnect12(SessionDisconnectEvent event) {
        StompHeaderAccessor headerAccessor = StompHeaderAccessor.wrap(event.getMessage());
        //String userId = (String) headerAccessor.getSessionAttributes().get("clientId");
        
    	logger.info("In handleSessionDisconnect " + event);
        
    }
     */    
    
}