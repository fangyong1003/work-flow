import {assign, forEach} from 'min-dash';
import {getDi, isAny} from 'bpmn-js/lib/util/ModelUtil.js';

/**
 * PaletteProvider：Create an append action.
 * @param elementFactory
 * @param create
 * @param type
 * @param group
 * @param className
 * @param title
 * @param options
 */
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

/**
 * ContextPadProvider：Create an append action.
 * @param extraParams
 * @param type
 * @param group
 * @param className
 * @param title
 * @param options
 */
export function appendAction(extraParams, type, group, className, title, options) {
  let {elementFactory, create, autoPlace, translate} = extraParams;

  if (typeof title !== 'string') {
    options = title;
    title = translate('Append {type}', {type: type.replace(/^bpmn:/, '')});
  }

  function appendStart(event, element) {

    let shape = elementFactory.createShape(assign({type: type}, options));
    create.start(event, shape, {
      source: element
    });
  }

  let append = autoPlace ? function (event, element) {
    let shape = elementFactory.createShape(assign({type: type}, options));

    autoPlace.append(element, shape);
  } : appendStart;


  return {
    group: group,
    className: className,
    title: title,
    action: {
      dragstart: appendStart,
      click: append
    }
  };
}

export function isEventType(businessObject, type, eventDefinitionType) {
  let isType = businessObject.$instanceOf(type);
  let isDefinition = false;

  let definitions = businessObject.eventDefinitions || [];
  forEach(definitions, function (def) {
    if (def.$type === eventDefinitionType) {
      isDefinition = true;
    }
  });

  return isType && isDefinition;
}

export function isAppendAction(element) {
  return (!element || isAny(element, ['bpmn:Process', 'bpmn:Collaboration', 'bpmn:Participant', 'bpmn:SubProcess'])
  );
}