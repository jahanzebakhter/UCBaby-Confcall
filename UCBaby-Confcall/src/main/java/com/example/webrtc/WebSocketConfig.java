package com.example.webrtc;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.simp.user.SimpUser;
import org.springframework.messaging.simp.user.SimpUserRegistry;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.socket.server.standard.ServletServerContainerFactoryBean;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private static Logger logger = LoggerFactory.getLogger(WebSocketConfig.class);
    

	
	@Autowired
	@Qualifier  ( "FilterChannelInterceptor")
	FilterChannelInterceptor filterChannelInterceptor;

	// increase the buffer size to avoid the websocket disconnect error
	
	@Bean
    public ServletServerContainerFactoryBean createWebSocketContainer() {
        ServletServerContainerFactoryBean container = new ServletServerContainerFactoryBean();
        // Set buffer size to 2 MB (in bytes)
        container.setMaxTextMessageBufferSize(2 * 1024 * 1024);
        container.setMaxBinaryMessageBufferSize(2 * 1024 * 1024);
        return container;
    }	
	
 
	@Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic" ,"/user" );
        // ,"/user"
        config.setApplicationDestinationPrefixes("/app");
        logger.info("Config: " + config.toString());
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/websocket").addInterceptors(getInterceptor()).withSockJS();
 
    	//registry.addEndpoint("/websocket").addInterceptors(new FilterChannelInterceptor()).withSockJS();
        logger.info("Registry: " + registry.toString());
    }


	@Override
	public void configureClientInboundChannel(ChannelRegistration registration) {
		registration.interceptors(filterChannelInterceptor);
	}
    

    private HandshakeInterceptor getInterceptor() {
        return new HandshakeInterceptor(){

            @Override
            public boolean beforeHandshake(ServerHttpRequest request, ServerHttpResponse response, WebSocketHandler wsHandler, Map<String, Object> attributes) throws Exception {
                
            	logger.info("In before Handshake Interceptor, Request: " + 
            			request.getHeaders());
               	logger.info("In before Handshake Interceptor, URI: " + 
            			request.getURI());
           	
        	
            	
            	return true; //TODO
            }

            @Override
            public void afterHandshake(ServerHttpRequest request, ServerHttpResponse response, WebSocketHandler wsHandler, Exception exception) 
            {
            	logger.info("In After Handshake Interceptor, Request: " + 
            			request.getHeaders());
               	logger.info("In After Handshake Interceptor, URI: " + 
            			request.getURI());
            	
            }

        };
    }


}

 
