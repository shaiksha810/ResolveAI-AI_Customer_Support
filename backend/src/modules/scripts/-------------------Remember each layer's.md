-------------------Remember each layer's responsibility---------------------

Layer	        Kya karega?	            
Routes	        Endpoint mapping	
Middleware	    Authentication, validation	
Controller	    HTTP request and response	
Service	        Business rules	
Repository	    Database operations	
Model	        Schema and constraints	
Utils	        Reusable helpers	
Config	        Application configuration	
Types	        Type contracts	

Simple rule yaad rakhna:

=> Controller handles HTTP. 
=> Service handles business. 
=> Repository handles data.

Har small feature mein unnecessarily multiple layers create karna compulsory nahi hai. ResolveAI mein complexity ke according layers use karenge.