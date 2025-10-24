function base_bettercover(widget_id, url, skin, parameters)
{
    // Will be using "self" throughout for the various flavors of "this"
    // so for consistency ...

    self = this;

    // Initialization

    self.widget_id = widget_id;

    // Store on brightness or fallback to a default

    // Parameters may come in useful later on

    self.parameters = parameters;

    // Toggle needs to be referenced from self for the timeout function

    self.toggle = toggle;

    // Define callbacks for on click events
    // They are defined as functions below and can be any name as long as the
    // 'self'variables match the callbacks array below
    // We need to add them into the object for later reference

    self.OnButtonClick = OnButtonClick;
    self.OnRaiseLevelClick = OnRaiseLevelClick
    self.OnLowerLevelClick = OnLowerLevelClick
    self.onChange = onChange

    var callbacks =
        [
            {"selector": '#' + widget_id + ' > span', "action": "click", "callback": self.OnButtonClick},
            {"selector": '#' + widget_id + ' #level-up', "action": "click", "callback": self.OnRaiseLevelClick},
            {"selector": '#' + widget_id + ' #level-down', "action": "click", "callback": self.OnLowerLevelClick},
			{"observable": "SliderValue", "action": "change", "callback": self.onChange},
        ]

    // Define callbacks for entities - this model allows a widget to monitor multiple entities if needed
    // Initial will be called when the dashboard loads and state has been gathered for the entity
    // Update will be called every time an update occurs for that entity

    self.OnStateAvailable = OnStateAvailable;
    self.OnStateUpdate = OnStateUpdate;

    var monitored_entities =
        [
            {"entity": parameters.entity, "initial": self.OnStateAvailable, "update": self.OnStateUpdate},
        ];

    // Finally, call the parent constructor to get things moving

    WidgetBase.call(self, widget_id, url, skin, parameters, monitored_entities, callbacks);
	
	if (self.parameters.disable_slider === 1) {
			self.set_field(self, "slidercontainer_style", "visibility: hidden");
	}

    // Function Definitions

    // The StateAvailable function will be called when
    // self.state[<entity>] has valid information for the requested entity
    // state is the initial state

    function OnStateAvailable(self, state)
    {
        self.state = state.state;
        console.log("state: ", state)
        if ("position" in state.attributes)
        {
            self.level = 100 - state.attributes.position
        }
        else
        {
            self.level = 100
        }
        set_view(self)
    }

    // The OnStateUpdate function will be called when the specific entity
    // receives a state update - its new values will be available
    // in self.state[<entity>] and returned in the state parameter

    function OnStateUpdate(self, state)
    {
        self.state = state.state;
        if ("position" in state.attributes)
        {
            self.level = 100 - state.attributes.position
        }
        else
        {
            self.level = 100
        }
        set_view(self)
    }

    function OnButtonClick(self)
    {
        if (self.state === self.parameters.state_active)
        {
             args = jQuery.extend(true, {}, self.parameters.post_service_inactive)
        }
        else
        {
            args = jQuery.extend(true, {}, self.parameters.post_service_active)
        }
        args["namespace"] = self.parameters.namespace

        self.call_service(self, args);
        toggle(self);
    }
	
    function OnRaiseLevelClick(self)
    {
        self.level = self.level - 10;
        self.level = parseInt(self.level)
        if (self.level < 0)
        {
            self.level = 0
        }
        args = jQuery.extend(true, {}, self.parameters.post_service_set_position);
        args["position"] = 100 - self.level
        self.call_service(self, args)
    }

    function OnLowerLevelClick(self)
    {
        self.level = self.level + 10;
        if (self.level > 100)
        {
            self.level = 100;
        }
        self.level = parseInt(self.level)
        if (self.level == 100)
        {
            args = jQuery.extend(true, {}, self.parameters.post_service_inactive)
        }
        else
        {
            args = jQuery.extend(true, {}, self.parameters.post_service_set_position)
            args["position"] = 100 - self.level
        }
        self.call_service(self, args)
    }

	function onChange(self)
    {
        if (self.level != self.ViewModel.SliderValue())
        {
            self.level = self.ViewModel.SliderValue()
	    args = jQuery.extend(true, {}, self.parameters.post_service_set_position)
        args["position"] = 100 - self.level
	    self.call_service(self, args)
        }
    }

    function toggle(self)
    {
        if (self.state === self.parameters.state_active)
        {
            self.state = self.parameters.state_inactive;
        }
        else
        {
            self.state = self.parameters.state_active;
        }
        set_view(self, self.state)
    }

    // Set view is a helper function to set all aspects of the widget to its
    // current state - it is called by widget code when an update occurs
    // or some other event that requires a an update of the view

    function set_view(self)
    {

        if (self.state == "closed")
        {
            // Set Icon will set the style correctly for an icon
            self.set_icon(self, "icon", self.icons.icon_on)
            // Set view will set the view for the appropriate field
            self.set_field(self, "icon_style", self.css.icon_style_active)
        }
        else
        {
            self.set_icon(self, "icon", self.icons.icon_off)
            self.set_field(self, "icon_style", self.css.icon_style_inactive)
        }
        if (typeof self.level == 'undefined')
        {
            self.set_field(self, "level", 0)
            self.set_field(self, "SliderValue", 0)
        }
        else
        {
            self.set_field(self, "level", self.level)
            self.set_field(self, "SliderValue", self.level)
        }
    }
}