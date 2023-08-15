import {assign} from 'min-dash';
import {getDi} from 'bpmn-js/lib/util/ModelUtil.js';

export function createAction(elementFactory, create, type, group, className, title, options) {
  function createListener(event) {
    const shape = elementFactory.createShape(assign({type: type}, options));

    if (options) {
      const di = getDi(shape);
      di.isExpanded = options.isExpanded;
      di.eventDefinitionType = options.eventDefinitionType;
    }

    create.start(event, shape);
  }

  return {
    group: group,
    className: className,
    title: title,
    action: {
      dragstart: createListener,
      click: createListener
    }
  };
}
