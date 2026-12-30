// Codex session adapter. Supply the official tool bindings from an active session.
export async function produce({queue,prepare,generate,display,inspect,parallel,afterReview}) {
  let stopped=false
  const lane=async()=>{
    while(!stopped){
      const [job]=await queue('next',1)
      if(!job)return
      let saved=false
      try{
        const request=await prepare(job)
        const result=await generate(request)
        const path=result.output_hint?.split(' as ')[1]?.split(' by default')[0]
        if(!path)throw Error('Missing local image output')
        await queue('sheet',path,job.ticket)
        saved=true
        await display(result)
        const decisions=await inspect(job,path)
        if(!decisions){stopped=true;return}
        await queue('review','-',job.ticket,decisions)
        await afterReview(job)
      }catch(error){
        const quota=/quota|payment|credit|rate.limit|429|billing|usage limit/i.test(String(error))
        if(!saved)await queue('fail',quota?'quota':'generation interrupted',job.ticket)
        if(quota&&error.resetAt)await queue('pause',new Date(error.resetAt).toISOString())
        if(!quota&&!saved&&error.transient===true)continue
        stopped=true
        throw error
      }
    }
  }
  if(!Number.isSafeInteger(parallel)||parallel<1)throw Error('Invalid concurrency')
  const results=await Promise.allSettled(Array.from({length:parallel},lane))
  const failed=results.find(r=>r.status==='rejected')
  if(failed)throw failed.reason
}
