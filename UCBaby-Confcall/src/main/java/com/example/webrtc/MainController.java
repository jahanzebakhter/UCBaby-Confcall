package com.example.webrtc;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gargoylesoftware.htmlunit.javascript.host.media.rtc.RTCSessionDescription;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.user.SimpUser;
import org.springframework.messaging.simp.user.SimpUserRegistry;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.socket.TextMessage;
import org.springframework.context.ApplicationEvent;
import org.springframework.context.ApplicationListener;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.util.Map;

@Controller
@Configuration

public class MainController implements ApplicationListener<ApplicationEvent>{

   
	
    
    private static Logger logger = LoggerFactory.getLogger(MainController.class); 

    @Autowired
    SimpMessagingTemplate simpMessagingTemplate;

    @Autowired 
    private SimpUserRegistry simpUserRegistry;


    
    @Override
    public void onApplicationEvent(ApplicationEvent applicationEvent) {
        
    	// Can log a lot of application events
    	//logger.info("Application Event : " + applicationEvent);
    }
    
    
    @RequestMapping(value = "/d4ad0b07-4065-48cf-a48d-154436d03bc3", method =  RequestMethod.GET)
    public String index(HttpServletRequest request, HttpServletResponse response){
    	logger.info("In Simple Get /");
        // create a cookie
        Cookie cookie = new Cookie("session", request.getSession().getId());

        //add cookie to response
        response.addCookie(cookie);
        return "index";
    }

    @RequestMapping(value = "/61a02bec-c5df-4e77-8bf3-0a236ef4d678", method =  RequestMethod.GET)
    public String index2(){
    	logger.info("In Simple Get 2 /");
        return "index2";
    }

    

    @RequestMapping(value = "/host", method =  RequestMethod.GET)
    public String host(){
    	logger.info("In Simple Get Host Point to Index Host.");
        return "index-host";
    }
   

    @RequestMapping(value = "/client", method =  RequestMethod.GET)
    public String client(){
    	logger.info("In Simple Get Host Point to Index Client.");
        return "index-client";
    }
    
    
    
    /*
    @MessageMapping("/testServer")
    @SendTo("/topic/testServer")
    public String testServer(String Test){
    	logger.info("Testing Server");
    	
        return Test;
    }
    */

    @MessageMapping("/privateMessage")
    public void privateMessage( String messageJson){

    	logger.info("Private Message");
        JSONObject jsonObject = new JSONObject(messageJson);
        logger.info("Message:  " + messageJson);
       
        //logger.info("Message To Path User: " + toUser );
      
        simpMessagingTemplate.convertAndSendToUser(jsonObject.getString("messageTo"),"/queue/message", messageJson);
        logger.info("Message Sent");
    }   
    
    
    /*
    @MessageMapping("/addUser")
    public void addUser(String user){
    	logger.info("User Received: " + user);
        
          users.add(user);

        
    	logger.info("Current Users");

        for (String u :users) {
        	logger.info("User" + u);
        }
        logger.info("User Added Successfully");   
        
    }
    */
    
    
    

    @MessageMapping("/call")
    public void Call(String call){
        JSONObject jsonObject = new JSONObject(call);
        logger.info("Calling to: "+jsonObject.get("callTo")+" Call from: "+jsonObject.get("callFrom"));
        //logger.info("Calling to class: "+jsonObject.get("callTo").getClass()+" Call from class "+jsonObject.get("callFrom").getClass());
        simpMessagingTemplate.convertAndSendToUser(jsonObject.getString("callTo"),"/topic/call",jsonObject.get("callFrom"));
    }

    @MessageMapping("/offer")
    public void Offer(String offer){

    	logger.info("Offer Came");
        JSONObject jsonObject = new JSONObject(offer);
        logger.info("Offer: " + jsonObject.get("offer") + "");
        logger.info("Offer To User: " + jsonObject.get("toUser")+ "" );
        logger.info("Offer From User: " + jsonObject.get("fromUser") + "");
        simpMessagingTemplate.convertAndSendToUser(jsonObject.getString("toUser"),"/topic/offer",offer);
        logger.info("Offer Sent");
    }

    @MessageMapping("/answer")
    public void Answer(String answer){
    	logger.info("Answer came");
    	logger.info(answer);
        JSONObject jsonObject = new JSONObject(answer);
        logger.info(jsonObject.get("toUser") + "");
        logger.info(jsonObject.get("fromUser") + "");
        logger.info(jsonObject.get("answer") + "");
        simpMessagingTemplate.convertAndSendToUser(jsonObject.getString("toUser"),"/topic/answer",answer);
        logger.info("Answer Sent");
    }
    @MessageMapping("/candidate")
    public void Candidate(String candidate){
        JSONObject jsonObject = new JSONObject(candidate);
    	logger.info("Candidate came"  + jsonObject.get("fromUser") + " Type of Call" + jsonObject.get("typeOfCall"));

    	logger.info("Candidate candidate: " + jsonObject.get("candidate") + "");
        simpMessagingTemplate.convertAndSendToUser(jsonObject.getString("toUser"),"/topic/candidate",candidate);
        logger.info("Candidate Sent" + jsonObject.get("toUser"));


    }

    @MessageMapping("/subscribedUsers")
    public void getSubscribedusers(String subscribeUserMessage){
   
    	logger.info("Message to get Subscribed Users:  " +  subscribeUserMessage);
    	
    	for  (SimpUser simpUser : simpUserRegistry.getUsers())
    	{
    		logger.info(simpUser.getName());
    	}
    		

    }
}
