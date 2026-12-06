// Домашняя работа 07. События: страница отвечает
console.log('Старт! Файл подключён');

// Ваш код — ниже.
const _storage_key='expedition-archive';
const jsonField=document.querySelector('#json');
const list=document.querySelector('#list');
const result=document.querySelector('#result');

let members=[];
class Member{
    constructor(name, hp){
        this.name=name;
        this.hp=hp;
    }
    toJSON(){
        return {name: this.name, hp: this.hp};
    }
}

function parseMembers(text){
    let data;
    try{
        data=JSON.parse(text);
    }catch(error){
        throw new Error(`Некорректный JSON: ${error.message}`);
    }
    if(!Array.isArray(data)){
        throw new Error('Ожидался массив');
    }

    const parsed=[];
    for (let index=0; index<data.length; index++){
        const item=data[index];
        const position=`Участник №${index + 1}`;

        if(item===null||typeof item!=='object' || Array.isArray(item)){
            throw new Error(`${position}: ожидался объект`);
        }
        if(typeof item.name!=='string' || !item.name.trim()) {
            throw new Error(`${position}: name должно быть непустой строкой`);
        }
        if(typeof item.hp!=='number' || !Number.isFinite(item.hp) || item.hp<0 || item.hp>100) {
            throw new Error(`${position}: hp должно быть числом от 0 до 100`);
        }
        parsed.push(new Member(item.name.trim(), item.hp));
    }
    return parsed;
}
function render(){
    list.replaceChildren();
    members.forEach((member, index)=>{
        const card=document.createElement('article');
        card.className='card';
        const text=document.createElement('span');
        text.textContent=`${member.name} — HP: ${member.hp}`;
        const button=document.createElement('button');
        button.type='button';
        button.dataset.index=index;
        button.textContent='Убрать';

        card.append(text, button);
        list.append(card);
    });
}
function showResult(message, isError=false){
    result.textContent=message;
    result.classList.toggle('error', isError);
}


document.querySelector('#load').addEventListener('click', ()=>{
    try{
        members=parseMembers(jsonField.value);
        render();
        showResult(`Прочитано участников: ${members.length}`);
    }catch(error){
        showResult(error.message, true);
    }
});
document.querySelector('#export').addEventListener('click', ()=>{
    jsonField.value=JSON.stringify(members, null, 2);
    showResult('JSON получен из текущего списка');
});
document.querySelector('#save').addEventListener('click',()=>{
    try{
        localStorage.setItem(_storage_key, JSON.stringify(members));
        showResult(`Сохранено участников: ${members.length}`);
    }catch (error){
        showResult(`Не удалось сохранить: ${error.message}`, true);
    }
});
document.querySelector('#restore').addEventListener('click',()=>{
    let saved;
    try{
        saved=localStorage.getItem(_storage_key);
    }catch(error){
        showResult(`Хранилище недоступно: ${error.message}`, true);
        return;
    }

    if(saved===null){
        showResult('Сохранённого архива нет', true);
        return;
    }

    try{
        members=parseMembers(saved);
        render();
        jsonField.value=JSON.stringify(members, null, 2);
        showResult(`Восстановлено участников: ${members.length}`);
    }catch(error){
        showResult(`Архив повреждён, восстановить не удалось ${error.message}`, true);
    }
});
document.querySelector('#clear').addEventListener('click',()=>{
    try{
        localStorage.removeItem(_storage_key);
    }catch(error){
        showResult(`Не удалось удалить: ${error.message}`, true);
        return;
    }
    members=[];
    render();
    showResult('Архив забыт');
});

list.addEventListener('click', (event)=>{
    const button=event.target.closest('button[data-index]');
    if(!button) {return;}
    const [removed]=members.splice(Number(button.dataset.index), 1);
    render();
    showResult(`Убран: ${removed.name}`);
});
