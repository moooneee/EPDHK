angular.module('a04a5141-9a48-4dc5-a7b6-ecb913671060', [
  'core.services.WidgetAPI'
]).directive('helloWorld', widgetComponent);

function widgetComponent(WidgetAPI) {

  function widgetContainer(scope, element, params) {
    var api = new WidgetAPI(params);
    
    // interaction event fired when a new interaction is created or has been updated
    api.onDataEvent('onInteractionEvent', function (data) {
      console.log('onInteractionEvent', data);
    });

    
    // triggered when card is focused
    api.onDataEvent('onCardFocusedEvent', function (data) {
      console.log('onCardFocusedEvent', data);
    });
    
    api.onDataEvent('', function (data) {
      console.log('######all######', data);
    });

    // called when widget is destroyed
    element.on('$destroy', function () {
      api.unregister();
      scope.$destroy();
    });

  }

  return {
    scope: {},
    replace: true,
    template: template,
    link: widgetContainer
  };
}
