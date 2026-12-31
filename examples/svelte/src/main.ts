import { mount } from 'svelte';
import 'small-replies/styles.css'; // once per app
import Likes from './Likes.svelte';

mount(Likes, { target: document.getElementById('app')! });
