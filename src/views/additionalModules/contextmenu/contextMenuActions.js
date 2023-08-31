export default function () {
  let replaceElement;
  let elementFactory;
  let create;

  function replaceAction(target, currentElement, modeler) {
    if (!replaceElement) {
      replaceElement = modeler.get('bpmnReplace').replaceElement;
    }
    replaceElement(currentElement, target);
  }

  function appendAction(target, event, modeler) {
    if (!elementFactory) {
      elementFactory = modeler.get('elementFactory');
    }
    if (!create) {
      create = modeler.get('create');
    }
    const shape = elementFactory.createShape(target);
    if (target.isExpanded != null) {
      shape.businessObject.di.isExpanded = target.isExpanded;
    }
    setTimeout(() => create.start(event, shape), 30);
  }

  return {
    replaceAction,
    appendAction
  };
}