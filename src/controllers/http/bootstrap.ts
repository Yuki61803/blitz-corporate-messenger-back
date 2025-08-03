const express = require('express');
const bootstrap = express.Router();
const multer = require('multer')

const upload = multer();

import register from "./handlers/auth/register";
import auth from "./handlers/auth/auth";
import authMe from "./handlers/auth/auth_me";
import logout from "./handlers/auth/logout";
import reset from "./handlers/auth/reset";

import password from "./handlers/misc/password";
import profile from "./handlers/misc/profile";
import avatar from "./handlers/misc/avatar";
import user from "./handlers/misc/user";

import message from "./handlers/misc/message";
import messageDelete from "./handlers/misc/message_delete";

import member from "./handlers/misc/member";
import chats from "./handlers/misc/chats";
import group_image from "./handlers/misc/group_image";
import group from "./handlers/misc/group";

bootstrap.post('/register', register);
bootstrap.post('/auth', auth);
bootstrap.get('/auth/me', authMe);
bootstrap.post('/logout', logout);
bootstrap.post('/reset', reset);

bootstrap.get('/user', user);
bootstrap.post('/password', password);
bootstrap.post('/profile', profile);
bootstrap.post('/avatar', upload.single('avatar'), avatar);

bootstrap.post('/message', message);
bootstrap.delete('/message', messageDelete);

bootstrap.post('/member', member);
bootstrap.get('/chats', chats);
bootstrap.post('/groupimage', upload.single('avatar'), group_image);
bootstrap.post('/group', group);




export default bootstrap;