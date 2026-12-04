package com.example.webrtc;

import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.BeansException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.ApplicationContext;
import org.springframework.context.ApplicationContextAware;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.stereotype.Component;

import com.example.webrtc.messageDomain.ChatMessage;
import com.example.webrtc.messageDomain.MessageType;
import com.example.webrtc.messageDomain.UserMap;

import lombok.RequiredArgsConstructor;


@Component("FilterChannelInterceptor")

class FilterChannelInterceptor implements ChannelInterceptor  
 {

	
	
	
		@Autowired 
		@Qualifier ("UserMap")
		UserMap users;
		
		
		@Autowired
	 public ApplicationContext applicationContext;
	 
	 private static Logger logger = LoggerFactory.getLogger(FilterChannelInterceptor.class);
	    
 
	 
	 
	 
    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel)  {
       
    	StompHeaderAccessor headerAccessor= StompHeaderAccessor.wrap(message);
    	
        
        List <String >nativeHeaderAttributesClientId = headerAccessor.getNativeHeader("clientId");
        String sessionId = headerAccessor.getSessionId();
        
     	 
    	logger.info("In Filter Channel Interceptor pre send. Message: " + message);
        
        if (StompCommand.CONNECT.equals(headerAccessor.getCommand()) )
        {
            if (users.getUserMap().containsValue(nativeHeaderAttributesClientId.get(0)) ) // already contains client id
            		return null;
            
            users.getUserMap().put(sessionId, nativeHeaderAttributesClientId.get(0));
        }

       /*
        *  if (StompCommand.SUBSCRIBE.equals(headerAccessor.getCommand()) )
        
        {
        	 if (users.getUserMap().get(nativeHeaderAttributesClientId.get(0))!= null )
        		 return message;
        	 else
        		 return null;
        }
		*/

        return message;
    }









	@Override
	public void postSend(Message<?> message, MessageChannel channel, boolean sent) {
		// TODO Auto-generated method stub
		ChannelInterceptor.super.postSend(message, channel, sent);
		
    	//logger.info("In Filter Channel Interceptor post send. message: " + message);
    	//logger.info("In Filter Channel Interceptor post send. channel: " + channel);
    	//logger.info("In Filter Channel Interceptor post send. sent: " + sent);
		
		
    	StompHeaderAccessor headerAccessor= StompHeaderAccessor.wrap(message);
        
        List <String >nativeHeaderAttributesClientId = headerAccessor.getNativeHeader("clientId");
        String sessionId = headerAccessor.getSessionId();
        
        
        
     	 
    	//logger.info("In Filter Channel Interceptor pre send. Message: " + message);
        
        // if host is subscribing send all the existing non Host Client List
        // only if the host is subscribing to the public message for listening to 
        //client Joining
        if (StompCommand.SUBSCRIBE.equals(headerAccessor.getCommand())  && 
        		"HOST".equalsIgnoreCase( users.getUserMap().get(sessionId).toString() ) &&
        		
        		headerAccessor.getDestination().startsWith("/topic/public/clientJoin") )
        {
            	
            		//users.getUserMap().put(sessionId, nativeHeaderAttributesClientId.get(0));
            	
            	users.getUserMap().entrySet().stream()

            	.filter(entry -> {
        		
        		return !( entry.getValue().equalsIgnoreCase("HOST") );
        	
            	}  )
            	
            	
                   .map(entry -> { 
                   	
                       var chatMessage =  ChatMessage.builder()
                       		.type(MessageType.JOIN)
                               .sender(entry.getValue() )
                               .build();

                       	
                       //avoid circular dependency
                       SimpMessageSendingOperations messagingTemplate = 
                    		   applicationContext.getBean(SimpMessageSendingOperations .class);
                       
                       
                        messagingTemplate.convertAndSend("/topic/public/clientJoin", chatMessage);                   	
                        
                	   	return entry.getKey() + "=" + entry.getValue() ;
                   
                   })
                   	
                   	.toList();  
            	
            	
            	}
        

        
        
        // if c is subscribing send all the existing non Host Client List
        // only if the host is subscribing to the public message for listening to 
        //client Joining
        if (StompCommand.SUBSCRIBE.equals(headerAccessor.getCommand())  && 
        		
        		// send only if the other party which is attempting to subscribe is a client and not a host 
        		! ("HOST".equalsIgnoreCase( users.getUserMap().get(sessionId).toString() ) ) &&
        		
        		// send only if the other party is subscribing to listen to Host being present
        		headerAccessor.getDestination().startsWith("/topic/public/hostJoin") )
        {
            	
            		//users.getUserMap().put(sessionId, nativeHeaderAttributesClientId.get(0));
            	
            	users.getUserMap().entrySet().stream()

            	.filter(entry -> {
        		
            		// only if the entry in the user map is of type HOST then inform the joining client of the Host
        		return ( entry.getValue().equalsIgnoreCase("HOST") );
        	
            	}  )
            	
            	
                   .map(entry -> { 
                   	
                       var chatMessage =  ChatMessage.builder()
                       		.type(MessageType.JOIN)
                               .sender(entry.getValue() )
                               .build();

                       	
                       //avoid circular dependency
                       SimpMessageSendingOperations messagingTemplate = 
                    		   applicationContext.getBean(SimpMessageSendingOperations .class);
                       
                       
                        messagingTemplate.convertAndSend("/topic/public/hostJoin", chatMessage);                   	
                        
                	   	return entry.getKey() + "=" + entry.getValue() ;
                   
                   })
                   	
                   	.toList();  
            	
            	
            	}        
        

		
	}
	

 }