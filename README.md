# Kanban Project Manager

## 🚀 Running the app

| Folder | What it holds |
|---|---|
| `frontend/` | The app. Runs on Node.js as it is |
| `deploy/` | Container image (nginx) and Kubernetes files |

Each board is saved in the visitor's browser, so no database or storage volume is needed.

⚠️ On a real server, use HTTPS. Adding a card does not work on a plain `http://` address other than localhost.

### 🟢 Node.js

Built and tested with Node.js 26. To move it to a server, copy `frontend/` without `node_modules` and `.next`.

```
cd frontend
npm ci
npm run build
npm start          # http://localhost:3000
```

For development, use `npm run dev` instead of the last two commands.

### 📦 Podman

Run from the project root. On a Mac, run `podman machine start` first. Docker works too: replace `podman` with `docker`.

```
podman build -f deploy/Containerfile -t kanban frontend
podman run -d --name kanban -p 8080:8080 kanban          # http://localhost:8080
podman rm -f kanban                                      # stop and remove
```

If the server has a different processor from your computer, add `--platform linux/amd64` (Intel or AMD) or `--platform linux/arm64` to the build.

### ☸️ Kubernetes

1. Push the image to a registry your cluster can reach:

   ```
   podman tag kanban registry.example.com/kanban:1.0
   podman push registry.example.com/kanban:1.0
   ```

2. Set that address as `image` in `deploy/k8s.yaml`.
3. Deploy it and open it from your computer:

   ```
   kubectl apply -f deploy/k8s.yaml
   kubectl port-forward service/kanban 8080:80           # http://localhost:8080
   ```

To publish it, point your cluster's Ingress, with HTTPS, at the `kanban` service on port 80.

To try the same file without a cluster, build the image as above and leave `image` unchanged:

```
podman kube play --publish 8080:8080 deploy/k8s.yaml
podman kube down deploy/k8s.yaml
```

How to use and test the app: [frontend/README.md](frontend/README.md)

## Instructions

This is a skeleton project to be the basis for your Kanban project for Week 1 of the Complete AI Coder Course. See the course resources for more.

You should clone this repo within your projects directory with:

`git clone https://github.com/ed-donner/kanban.git`

And then refine the AGENTS.md before using in your Coding Agent of choice.

If you don't have git installed, you can [install it here](https://git-scm.com/install/) and you might need to reboot afterwards.

## Contributing your AGENTS.md

If you have suggested AGENTS.md changes that have worked well for you, please contribute them to benefit other students! Follow the instructions linked [here](https://edwarddonner.com/pr) to raise a PR to put it in community_contributions. Name your file something like ED_DONNER_AGENTS.md but with your name..

I can't wait to see your changes.

## Posting your app

When you've successfully built a Kanban app, if you'd like to post about it on LinkedIn and tag me, then I'll weigh in to amplify your success and draw more attention to your achievements.

If you see other students doing this, please weigh in yourself to add your support and encouragement. It's so helpful for the community if we support each other.