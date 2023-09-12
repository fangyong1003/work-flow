import store from '@/store';

/**
 * 获取assets资源
 * @param path
 * @returns {string}
 */
export function getAssetsFile(path) {
  return new URL(`../assets/img/${path}`, import.meta.url).href;
}

export function hasBtnAuth(authArr, authStr) {//判断按钮权限
  if (authArr) {
    return !!authArr.includes(authStr);
  }
}

//授权审核状态
export function formatAuthorizationStatus(status) {
  switch (status) {
    case '0':
      return '未审核';
    case '1':
      return '待审核';
    case '2':
      return '已审核';
    default:
      return '未审核';
  }
}

//状态
export function formatStatus(status) {
  switch (status) {
    case '0':
      return '启用';
    case '1':
      return '禁用';
    default:
      return '禁用';
  }
}

//校验数字
export function validatorNumber(rule, value, callback, reg) {
  reg = reg ? reg : /^\d*(\.\d*)?$/;
  if (value === '' || value === undefined) {
    if (rule.required) {
      return Promise.reject('必填项');
    } else {
      return Promise.resolve();
    }
  } else if (reg.test(value)) {
    return Promise.resolve();
  } else {
    return Promise.reject('格式错误');
  }
}

//手机格式校验
export function validateMobile(rule, value) {
  let reg = /^1[0-9]{10}$/;
  if (value === '' || value === undefined) {
    if (rule.required) {
      return Promise.reject('必填项');
    } else {
      return Promise.resolve();
    }
  } else if (reg.test(value)) {
    return Promise.resolve();
  } else {
    return Promise.reject('格式错误');
  }
}

//邮箱格式校验
export function validateEmail(rule, value) {
  let reg = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF]+\.)+[a-zA-Z\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF]{2,}))$/;
  if (value === '' || value === undefined) {
    if (rule.required) {
      return Promise.reject('必填项');
    } else {
      return Promise.resolve();
    }
  } else if (reg.test(value)) {
    return Promise.resolve();
  } else {
    return Promise.reject('格式错误');
  }
}

/**
 * URL地址
 * @param {*} s
 */
export function isURL(s) {
  return /^http[s]?:\/\/.*/.test(s);
}

/**
 * 去除富文本首尾空行
 * @param richText
 */
export function formatRichTextBr(richText) {
  let reg = /<\/?.+?\/?>/g;
  let str = richText.replace(reg, '');
  if(str.length <= 0) {
    return str
  } else {
    let reg = /<p><br><\/p>/gim;
    let t = [];
    let arr = [];
    while (t = reg.exec(richText)) {
      arr.push(t.index);
    }
    let start = 0;
    let end = richText.length;
    let blankLength = 11; //空行的标签字符串长度
    for (let n = 0; n < arr.length; n++) {
      if (arr[n] === n * blankLength) {
        start = (n + 1) * blankLength;
      }
    }
    for (let n = arr.length; n > 0; n--) {
      if (arr[n - 1] === richText.length - ((arr.length - (n - 1)) * blankLength)) {
        end = arr[n - 1];
      }
    }
    return richText.slice(start, end);
  }
}

/**
 * 金额格式化，千分位
 * @param value
 * @returns {number|string}
 */
export function formatNum(value) {
  if (value) {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  } else {
    return value;
  }
}

export function filterQueryString(value) {//获取?后参数值
  if (value) {
    let newVal = value.match(/([^?]+)$/)[1];
    let reg = new RegExp("(^|&)fileName=([^&]*)(&|$)", "i");
    let r = newVal.match(reg);
    if (r != null) {
      return (r[2]);
    } else {
      return null;
    }
  }
}

//日期转换
export function dateTime(value) {//yyyy-mm-dd hh:mm:ss
  if (value) {
    let d = new Date(parseInt(value)),
      year = d.getFullYear(),
      month = (d.getMonth() + 1) < 10 ? '0' + (d.getMonth() + 1) : '' + (d.getMonth() + 1),
      day = d.getDate() < 10 ? '0' + d.getDate() : '' + d.getDate(),
      hour = d.getHours() < 10 ? '0' + d.getHours() : '' + d.getHours(),
      minutes = d.getMinutes() < 10 ? '0' + d.getMinutes() : '' + d.getMinutes(),
      seconds = d.getSeconds() < 10 ? '0' + d.getSeconds() : '' + d.getSeconds();
    return year + '-' + month + '-' + day + ' ' + hour + ':' + minutes + ':' + seconds;
  }
}

//日期转换
export function formatDate(value) {//yyyy-mm-dd
  if (value) {
    let d = new Date(parseInt(value)),
      year = d.getFullYear(),
      month = (d.getMonth() + 1) < 10 ? '0' + (d.getMonth() + 1) : '' + (d.getMonth() + 1),
      day = d.getDate() < 10 ? '0' + d.getDate() : '' + d.getDate();
    return year + '-' + month + '-' + day;
  }
}

//获取参数
export function getQueryString(name) {
  var reg = new RegExp('(^|&)' + name + '=([^&]*)(&|$)', 'i');
  var r = window.location.search.substr(1).match(reg);
  if (r != null) {
      return unescape(r[2]);
  }
  return null;
}

export function addMask() {
  let tt = store.state.loginUserMsg;
  let str = tt.companyName+tt.mobile.slice(7)
  let can = document.createElement('canvas');
  let body = document.body;
  body.appendChild(can);
  can.width=500;
  can.height=310;
  can.style.display='none';
  let cans = can.getContext('2d');
  cans.rotate(-20*Math.PI/200);
  cans.font = "16px Microsoft JhengHei";
  cans.fillStyle = "rgba(10, 10, 10, 0.80)";
  cans.textAlign = 'left';
  cans.textBaseline = 'Middle';
  cans.fillText(str,can.width/3,can.height/2);
  body.style.backgroundImage="url("+can.toDataURL("image/png")+")";
}