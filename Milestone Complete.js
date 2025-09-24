async function getToken() {
  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "application/x-www-form-urlencoded");

  const urlencoded = new URLSearchParams();
  urlencoded.append("grant_type", "password");
  urlencoded.append("username", "admin@encompass:BE901421");
  urlencoded.append("password", "Pmc2023//");
  urlencoded.append("client_id", "xi21h3z");
  urlencoded.append("client_secret", "DFpEK5K&DaEIhjzA0OyLzHb4xoUfImmL4OuIwth!qumn5tg65eSBvak7gf810hPW");

  const requestOptions = {
    method: "POST",
    headers: myHeaders,
    body: urlencoded,
    redirect: "follow"
  };

  const response = await fetch("https://api.elliemae.com/oauth2/v1/token?=", requestOptions);
  if (!response.ok) {
    Alert(`Token request failed: ${response.status} ${await response.text()}`);
  }
  const { access_token, token_type } = await response.json();
  return { access_token, token_type };
}

async function getMilestoneId(guid, token) {
  const myHeaders1 = new Headers();
  myHeaders1.append("Accept", "application/json");
  myHeaders1.append("Content-Type", "application/json");
  myHeaders1.append("Authorization", `${token.token_type} ${token.access_token}`);

  const requestOptions1 = {
    method: "GET",
    headers: myHeaders1,
    redirect: "follow"
  };

  const response1 = await fetch(`https://api.elliemae.com/encompass/v3/loans/${guid}/milestones`, requestOptions1);
  if (!response1.ok) {
    Alert(`Get milestones failed: ${response1.status} ${await response1.text()}`);
  }

  const data = await response1.json();
  let msId = null;
  for (let i = 0; i < data.length; i++) {
    if (data[i].name === "Initial Application") {
      msId = data[i].id;
      break;
    }
  }
  if (!msId) {
    Alert("Milestone 'Initial Application' not found.");
  }
  return msId;
}

async function patchMilestone(guid, msId, token) {
  const myHeaders2 = new Headers();
  myHeaders2.append("Accept", "application/json");
  myHeaders2.append("Content-Type", "application/json");
  myHeaders2.append("Authorization", `${token.token_type} ${token.access_token}`);

  const raw = JSON.stringify({
    doneIndicator: true
  });

  const requestOptions2 = {
    method: "PATCH",
    headers: myHeaders2,
    body: raw,
    redirect: "follow"
  };

  const resp = await fetch(`https://api.elliemae.com/encompass/v3/loans/${guid}/milestones/${msId}`, requestOptions2);
  if (!resp.ok) {
    Alert(`Patch milestone failed: ${resp.status} ${await resp.text()}`);
  }
  const result = await resp.text();
  Alert(result);
}

(async function main() {
  const guid = await loan.getField('GUID');
  const token = await getToken();
  const msId = await getMilestoneId(guid, token);
  await patchMilestone(guid, msId, token);
})().catch(err => console.error(err));
