package com.example.webrtc.messageDomain;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Component;

@Component("UserMap")
public class UserMap {

	Map<String, String> users = new HashMap <String, String>();

    public Set<String> getUserList()
	{
		return users.keySet();
	}
    
    public Map<String, String> getUserMap()
	{
		return users;
	}
 


}
